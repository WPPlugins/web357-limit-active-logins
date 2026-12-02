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
use Web357\WP\LimitActiveLogins\LALEngine;

/**
 * User-facing texts: the Block message and "why was I logged out" notices.
 */
final class Notices
{
    /** Why the plugin ended a session (stored per verifier, see SessionStore::end()). */
    public const REASON_LIMIT = 'limit';
    public const REASON_LOGOUT_ALL = 'logout_all';
    public const REASON_IDLE = 'idle';
    public const REASON_ADMIN = 'admin';

    /**
     * Cheap check that needs no translations (safe before `init`, e.g. during auth-cookie validation).
     */
    public static function isKnownReason(string $reason): bool
    {
        return in_array($reason, [self::REASON_LIMIT, self::REASON_LOGOUT_ALL, self::REASON_IDLE, self::REASON_ADMIN], true);
    }

    public static function reasonMessage(string $reason): ?string
    {
        switch ($reason) {
            case self::REASON_LIMIT:
            case self::REASON_LOGOUT_ALL:
                return __('You were logged out because your account signed in on another device.', 'web357-limit-active-logins');
            case self::REASON_IDLE:
                return __('You were logged out after a period of inactivity.', 'web357-limit-active-logins');
            case self::REASON_ADMIN:
                return __('An administrator ended your session.', 'web357-limit-active-logins');
        }
        return null;
    }

    /**
     * HTML for the login error shown when Block mode rejects a login.
     */
    public static function blockMessage(WP_User $user, int $limit): string
    {
         
        return '<p>' . esc_html(sprintf(
            /* translators: %d: maximum number of active logins */
            _n(
                'You have reached the maximum number of active logins for this account (%d device). Please log out from another device and try again.',
                'You have reached the maximum number of active logins for this account (%d devices). Please log out from another device and try again.',
                $limit,
                'web357-limit-active-logins'
            ),
            $limit
        )) . '</p>';
         
        
    }
}
