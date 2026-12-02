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

namespace Web357\WP\LimitActiveLogins\Services;

defined('ABSPATH') || exit;

use WP_User;

/**
 * Site-wide session listing and forced logout, shared by the admin API and WP-CLI.
 */
final class SessionAdmin
{
    /**
     * Resolve a user from an ID, email or username.
     */
    public static function findUser(string $identifier): ?WP_User
    {
        $identifier = trim($identifier);
        if ($identifier === '') {
            return null;
        }
        if (ctype_digit($identifier)) {
            $user = get_user_by('id', (int) $identifier);
        } elseif (is_email($identifier)) {
            $user = get_user_by('email', $identifier);
        } else {
            $user = get_user_by('login', $identifier);
        }
        return $user ?: null;
    }

    /**
     * @param array{search?: string, role?: string, orderby?: string, order?: string, page?: int, per_page?: int} $args
     * @param callable(int): bool|null $canTarget Limits which users are listed (null = all).
     * @return array{items: array[], total: int, users: int}
     */
    public static function list(array $args, int $currentUserId = 0, string $currentToken = '', ?callable $canTarget = null): array
    {
        $search = trim((string) ($args['search'] ?? ''));
        $role = (string) ($args['role'] ?? '');
        $orderby = in_array($args['orderby'] ?? '', ['login', 'last_seen'], true) ? $args['orderby'] : 'last_seen';
        $desc = strtolower((string) ($args['order'] ?? 'desc')) !== 'asc';
        $perPage = max(1, min(25, (int) ($args['per_page'] ?? 20)));
        $page = max(1, (int) ($args['page'] ?? 1));
        $currentVerifier = $currentToken !== '' ? SessionStore::verifier($currentToken) : '';

        $userIds = ActiveUserIndex::userIds($role ? [$role] : []);
        if ($canTarget !== null) {
            $userIds = array_values(array_filter($userIds, $canTarget));
        }
        if ($search !== '') {
            // Exact ID/email/username first, then a partial match on login, email or display name.
            $exact = self::findUser($search);
            $userIds = $exact && in_array($exact->ID, $userIds, true)
                ? [$exact->ID]
                : array_values(array_filter($userIds, static function (int $userId) use ($search) {
                    $user = get_userdata($userId);
                    return $user && (stripos($user->user_login, $search) !== false
                        || stripos($user->user_email, $search) !== false
                        || stripos($user->display_name, $search) !== false);
                }));
        }

        // ponytail: builds the full row set in memory before paginating; fine for thousands of sessions,
        // move sorting/paging into SQL (default manager only) if sites with far more show up.
        $rows = [];
        foreach ($userIds as $userId) {
            $user = get_userdata($userId);
            foreach (SessionStore::forUser($userId)->all() as $verifier => $session) {
                $rows[] = self::row($user, $verifier, $session, $userId === $currentUserId && $verifier === $currentVerifier);
            }
        }
        usort($rows, static function (array $a, array $b) use ($orderby, $desc) {
            return $desc ? $b[$orderby] <=> $a[$orderby] : $a[$orderby] <=> $b[$orderby];
        });

        return [
            'items' => array_slice($rows, ($page - 1) * $perPage, $perPage),
            'total' => count($rows),
            'users' => count($userIds),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function row(WP_User $user, string $verifier, array $session, bool $isCurrent): array
    {
        return [
            'id' => $verifier,
            'user_id' => $user->ID,
            'user_login' => $user->user_login,
            'display_name' => $user->display_name,
            'email' => $user->user_email,
            'roles' => array_values((array) $user->roles),
            'avatar' => get_avatar_url($user->ID, ['size' => 64]),
            'ip' => (string) ($session['client_ip'] ?? $session['ip'] ?? ''),
            'browser' => (string) ($session['browser'] ?? UserAgentParser::parse((string) ($session['ua'] ?? ''))['browser']),
            'os' => (string) ($session['os'] ?? UserAgentParser::parse((string) ($session['ua'] ?? ''))['os']),
            'device' => (string) ($session['device'] ?? UserAgentParser::parse((string) ($session['ua'] ?? ''))['device']),
            'login' => (int) ($session['login'] ?? 0),
            'last_seen' => SessionStore::lastSeen($session),
            'expiration' => (int) ($session['expiration'] ?? 0),
            'is_current' => $isCurrent,
        ];
    }

    public static function endSession(int $userId, string $verifier): bool
    {
        $store = SessionStore::forUser($userId);
        if ($store->get($verifier) === null) {
            return false;
        }
        $store->end($verifier, Notices::REASON_ADMIN);
        return true;
    }

    /**
     * @param string|null $keepToken Raw token of a session to keep (the acting admin's own).
     */
    public static function endUser(WP_User $user, ?string $keepToken = null): int
    {
        $keep = $keepToken ? SessionStore::verifier($keepToken) : null;
        return SessionStore::forUser($user->ID)->endAllExcept($keep, Notices::REASON_ADMIN);
    }

    /**
     * End every session of every user except the acting admin's current one.
     *
     * @param callable(int): bool|null $canTarget Limits which users are logged out (null = all).
     */
    public static function endAllUsers(int $actingUserId = 0, string $actingToken = '', ?callable $canTarget = null): int
    {
        $ended = 0;
        foreach (ActiveUserIndex::userIds() as $userId) {
            if ($canTarget !== null && !$canTarget($userId)) {
                continue;
            }
            $keep = $userId === $actingUserId && $actingToken !== '' ? SessionStore::verifier($actingToken) : null;
            $ended += SessionStore::forUser($userId)->endAllExcept($keep, Notices::REASON_ADMIN);
        }
        return $ended;
    }
}
