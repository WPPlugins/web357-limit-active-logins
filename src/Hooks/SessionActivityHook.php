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

use Web357\WP\LimitActiveLogins\Services\SessionStore;

/**
 * Keeps `last_seen` current: the last request of any kind (page, AJAX, REST) made with a session,
 * written at most once a minute. Idle-yielding at login and the admin list use it, so someone
 * working in an AJAX-heavy screen is never mistaken for gone. Heartbeat ticks are background
 * polling and are ignored, so an abandoned tab cannot keep its session alive.
 */
class SessionActivityHook implements HookInterface
{
    public const WRITE_INTERVAL = 60;

    public function register(): void
    {
        add_action('init', [$this, 'onRequest'], 1);
    }

    public function onRequest(): void
    {
        if (!is_user_logged_in() || self::isHeartbeat()) {
            return;
        }
        self::touch(get_current_user_id(), wp_get_session_token());
    }

    public static function touch(int $userId, string $token, bool $force = false): void
    {
        if ($token === '') {
            return;
        }
        $store = SessionStore::forUser($userId);
        $verifier = SessionStore::verifier($token);
        $session = $store->get($verifier);
        if ($session === null) {
            return;
        }
        $now = time();
        if ($force || $now - (int) ($session['last_seen'] ?? 0) >= self::WRITE_INTERVAL) {
            $session['last_seen'] = $now;
            $store->update($verifier, $session);
        }
    }

    public static function isHeartbeat(): bool
    {
        // phpcs:ignore WordPress.Security.NonceVerification.Missing -- read-only check of the request type.
        return wp_doing_ajax() && isset($_POST['action']) && sanitize_key(wp_unslash($_POST['action'])) === 'heartbeat';
    }
}
