<?php

/* ======================================================
 # Web357 Limit Active Logins for WordPress - v1.0.0 (free version)
 # -------------------------------------------------------
 # Author: Web357
 # Copyright © 2014-2026 Web357. All rights reserved.
 # License: GNU/GPLv3, http://www.gnu.org/licenses/gpl-3.0.html
 # Website: https://www.web357.com/limit-active-logins-wordpress-plugin
 # Demo: 
 # Support: https://www.web357.com/support
 # Last modified: Wednesday 02 December 2026, 09:51:53 AM
 ========================================================= */

declare(strict_types=1);

namespace Web357\WP\LimitActiveLogins\Hooks;

defined('ABSPATH') || exit;

use WP_Error;
use WP_User;
use Web357\WP\LimitActiveLogins\LALEngine;
use Web357\WP\LimitActiveLogins\Services\ActiveUserIndex;
use Web357\WP\LimitActiveLogins\Services\ClientIp;
use Web357\WP\LimitActiveLogins\Services\LimitResolver;
use Web357\WP\LimitActiveLogins\Services\Locker;
use Web357\WP\LimitActiveLogins\Services\Notices;
use Web357\WP\LimitActiveLogins\Services\SessionStore;
use Web357\WP\LimitActiveLogins\Services\UserAgentParser;

/**
 * Enforces the active-login limit.
 *
 *   authenticate (prio 99, password already verified) → decide: pass / block / plan a trim
 *   attach_session_information                        → add client IP, device and activity data
 *   set_logged_in_cookie                              → remember the new token, index the user
 *   wp_login                                          → carry out the trim plan, release locks
 *
 * Trimming waits for wp_login so a login aborted later (e.g. by a 2FA step) ends nothing.
 */
class LoginLimitHook implements HookInterface
{
    public const NOTICE_COOKIE = 'web357_lal_notice';

    /** @var array<int, array{mode: string, limit: int}> */
    private static array $plans = [];

    /** @var array<int, string> Raw token of the session created in this request, per user. */
    private static array $newTokens = [];

    private static ?string $pendingNotice = null;

    public function register(): void
    {
        add_filter('authenticate', [$this, 'check'], 99, 1);
        add_filter('attach_session_information', [$this, 'attachSessionInformation'], 10, 2);
        add_action('set_logged_in_cookie', [$this, 'captureToken'], 10, 6);
        add_action('wp_login', [$this, 'afterLogin'], 10, 2);
        // Two-Factor stops the login inside wp_login and later creates the session without it.
        add_action('two_factor_user_authenticated', [$this, 'afterTwoFactor'], 10, 1);
        add_action('wp_logout', [ActiveUserIndex::class, 'removeIfNoSessions'], 10, 1);
        add_action('auth_cookie_bad_session_token', [$this, 'rememberEndedReason']);
        add_filter('login_message', [$this, 'endedNotice']);
    }

    /**
     * @param WP_User|WP_Error|null $user
     * @return WP_User|WP_Error|null
     */
    public function check($user)
    {
        if (!$user instanceof WP_User || !self::isBrowserLogin() || LimitResolver::isExempt($user)) {
            return $user;
        }

        $limit = LimitResolver::resolve($user);
        if ($limit !== LimitResolver::UNLIMITED) {
            Locker::acquire('u' . $user->ID);
            // user_can() above already loaded all of this user's meta (session_tokens included) into the
            // request cache before we held the lock; drop it so the count sees logins committed meanwhile.
            wp_cache_delete($user->ID, 'user_meta');
            $store = SessionStore::forUser($user->ID);

            if ($store->count() >= $limit) {
                self::endIdleSessions($store);
            }

            if ($store->count() >= $limit) {
                $mode = (string) apply_filters('web357_lal_login_mode', LALEngine::$pluginSettings->get('login_mode'), $user);
                if ($mode === 'allow' || $mode === 'logout_all') {
                    self::$plans[$user->ID] = ['mode' => $mode, 'limit' => $limit];
                } else {
                    Locker::releaseAll();
                    do_action('web357_lal_login_blocked', $user, $limit);
                    return new WP_Error('web357_lal_blocked', Notices::blockMessage($user, $limit));
                }
            }
        }

        

        return $user;
    }

    public function attachSessionInformation(array $session, int $userId): array
    {
        $userAgent = isset($_SERVER['HTTP_USER_AGENT']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_USER_AGENT'])) : '';
        $session = array_merge($session, UserAgentParser::parse($userAgent), [
            'client_ip' => ClientIp::current(),
            'last_seen' => time(),
        ]);
        
        return $session;
    }

    /**
     * @param string $cookie     Unused.
     * @param int    $expire     Unused.
     * @param int    $expiration Unused.
     */
    public function captureToken($cookie, $expire, $expiration, int $userId, string $scheme, string $token): void
    {
        self::$newTokens[$userId] = $token;
        ActiveUserIndex::add($userId);
    }

    public function afterLogin(string $login, WP_User $user): void
    {
        $plan = self::$plans[$user->ID] ?? null;
        unset(self::$plans[$user->ID]);

        // The second factor is still to come (and may never be completed): end nothing yet.
        // afterTwoFactor() applies the mode once the login really completes.
        if (self::awaitsSecondFactor($user)) {
            Locker::releaseAll();
            return;
        }

        $this->applyPlan($user, $plan);
    }

    /**
     * Two-Factor finished a login (new session already created in this request): apply the
     * Allow / Logout All mode now. Block was already decided at the password step.
     */
    public function afterTwoFactor($user): void
    {
        if (!$user instanceof WP_User || LimitResolver::isExempt($user)) {
            return;
        }
        $limit = LimitResolver::resolve($user);
        $mode = (string) apply_filters('web357_lal_login_mode', LALEngine::$pluginSettings->get('login_mode'), $user);
        if ($limit === LimitResolver::UNLIMITED || !in_array($mode, ['allow', 'logout_all'], true)) {
            return;
        }
        Locker::acquire('u' . $user->ID);
        wp_cache_delete($user->ID, 'user_meta');
        // The new session is already stored, so the account is over the limit only above $limit.
        $plan = SessionStore::forUser($user->ID)->count() > $limit ? ['mode' => $mode, 'limit' => $limit] : null;
        $this->applyPlan($user, $plan);
    }

    private static function awaitsSecondFactor(WP_User $user): bool
    {
        return class_exists('Two_Factor_Core') && method_exists('Two_Factor_Core', 'is_user_using_two_factor')
            && \Two_Factor_Core::is_user_using_two_factor($user->ID);
    }

    /**
     * @param array{mode: string, limit: int}|null $plan
     */
    private function applyPlan(WP_User $user, ?array $plan): void
    {
        if ($plan !== null) {
            $store = SessionStore::forUser($user->ID);
            $current = isset(self::$newTokens[$user->ID]) ? SessionStore::verifier(self::$newTokens[$user->ID]) : null;

            if ($plan['mode'] === 'logout_all') {
                $store->endAllExcept($current, Notices::REASON_LOGOUT_ALL);
            } else {
                // Keep the newest (limit - 1) other sessions next to the new one.
                $kept = 0;
                foreach ($store->newestFirst() as $verifier => $session) {
                    if ($verifier === $current) {
                        continue;
                    }
                    if ($kept < $plan['limit'] - 1) {
                        $kept++;
                        continue;
                    }
                    $store->end($verifier, Notices::REASON_LIMIT);
                }
            }
        }

        

        Locker::releaseAll();
    }

    /**
     * Core fires this when a cookie's session no longer exists. If we ended that session,
     * keep the reason for the login screen.
     */
    public function rememberEndedReason(array $cookieElements): void
    {
        $reason = SessionStore::takeEndedReason((string) ($cookieElements['token'] ?? ''));
        // Runs during auth-cookie validation, before `init`: no translation calls here.
        if ($reason === null || !Notices::isKnownReason($reason)) {
            return;
        }
        self::setNotice($reason);
    }

    /**
     * Show $reason on the login screen: in this request, and via a short-lived cookie on the next.
     */
    public static function setNotice(string $reason): void
    {
        self::$pendingNotice = $reason;
        if (!headers_sent()) {
            setcookie(self::NOTICE_COOKIE, $reason, time() + 10 * MINUTE_IN_SECONDS, COOKIEPATH, COOKIE_DOMAIN, is_ssl(), true);
        }
    }

    /**
     * @param string $message
     */
    public function endedNotice($message): string
    {
        $reason = self::$pendingNotice
            ?? (isset($_COOKIE[self::NOTICE_COOKIE]) ? sanitize_key(wp_unslash($_COOKIE[self::NOTICE_COOKIE])) : null);
        $text = $reason !== null ? Notices::reasonMessage($reason) : null;
        if ($text === null) {
            return (string) $message;
        }
        self::$pendingNotice = null;
        if (isset($_COOKIE[self::NOTICE_COOKIE]) && !headers_sent()) {
            setcookie(self::NOTICE_COOKIE, '', time() - HOUR_IN_SECONDS, COOKIEPATH, COOKIE_DOMAIN, is_ssl(), true);
        }
        return $message . '<p class="message">' . esc_html($text) . '</p>';
    }

    /**
     * Sessions idle longer than the threshold give their slot to the new login.
     */
    private static function endIdleSessions(SessionStore $store): void
    {
        $cutoff = time() - (int) LALEngine::$pluginSettings->get('idle_threshold_minutes') * MINUTE_IN_SECONDS;
        foreach ($store->all() as $verifier => $session) {
            if (SessionStore::lastSeen($session) < $cutoff) {
                $store->end($verifier, Notices::REASON_IDLE);
            }
        }
    }

    /**
     * XML-RPC and application-password requests create no browser session: never limit them.
     */
    private static function isBrowserLogin(): bool
    {
        if (defined('XMLRPC_REQUEST') && XMLRPC_REQUEST) {
            return false;
        }
        return !did_action('application_password_did_authenticate');
    }

    /** Test seam. */
    public static function resetState(): void
    {
        self::$plans = [];
        self::$newTokens = [];
        self::$pendingNotice = null;
        Locker::releaseAll();
    }
}
