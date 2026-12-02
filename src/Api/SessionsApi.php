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

namespace Web357\WP\LimitActiveLogins\Api;

defined('ABSPATH') || exit;

use InvalidArgumentException;
use Web357\WP\LimitActiveLogins\Services\SessionAdmin;

class SessionsApi extends AdminApiAbstract
{
    protected string $namespace = 'sessions';

    protected array $endpoints = [
        'list' => ['method' => 'GET'],
        'endSession' => ['method' => 'POST'],
        'endUser' => ['method' => 'POST'],
        'endAll' => ['method' => 'POST'],
    ];

    /**
     * Sessions are network-wide on multisite: a site admin may only act on members of their own
     * site, and never on a super admin unless they are one.
     */
    public static function canTarget(int $userId): bool
    {
        return !is_multisite()
            || (is_user_member_of_blog($userId) && (is_super_admin() || !is_super_admin($userId)));
    }

    public function actionList(): array
    {
        return SessionAdmin::list([
            'search' => $this->query('search'),
            'role' => $this->query('role'),
            'orderby' => $this->query('orderby', 'last_seen'),
            'order' => $this->query('order', 'desc'),
            'page' => (int) $this->query('page', '1'),
            'per_page' => (int) $this->query('per_page', '20'),
        ], get_current_user_id(), wp_get_session_token(), [self::class, 'canTarget']);
    }

    public function actionEndSession(): array
    {
        $body = $this->body();
        $userId = (int) ($body['user_id'] ?? 0);
        $sessionId = sanitize_key((string) ($body['session_id'] ?? ''));
        if (!self::canTarget($userId) || !SessionAdmin::endSession($userId, $sessionId)) {
            throw new InvalidArgumentException(esc_html__('Session not found.', 'web357-limit-active-logins'));
        }
        return ['ended' => 1, 'message' => __('Session ended.', 'web357-limit-active-logins')];
    }

    public function actionEndUser(): array
    {
        $user = SessionAdmin::findUser(sanitize_text_field((string) ($this->body()['user'] ?? '')));
        if ($user === null || !self::canTarget($user->ID)) {
            throw new InvalidArgumentException(esc_html__('User not found.', 'web357-limit-active-logins'));
        }
        // Never log the acting admin out of the session they are using right now.
        $keep = $user->ID === get_current_user_id() ? wp_get_session_token() : null;
        $ended = SessionAdmin::endUser($user, $keep);
        return [
            'ended' => $ended,
            /* translators: 1: number of sessions, 2: username */
            'message' => sprintf(_n('%1$d session of %2$s ended.', '%1$d sessions of %2$s ended.', $ended, 'web357-limit-active-logins'), $ended, $user->user_login),
        ];
    }

    public function actionEndAll(): array
    {
        $ended = SessionAdmin::endAllUsers(get_current_user_id(), wp_get_session_token(), [self::class, 'canTarget']);
        return [
            'ended' => $ended,
            /* translators: %d: number of sessions */
            'message' => sprintf(_n('%d session ended. You are still logged in.', '%d sessions ended. You are still logged in.', $ended, 'web357-limit-active-logins'), $ended),
        ];
    }
}
