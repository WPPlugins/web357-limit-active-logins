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
 * Effective active-login limit for a user. 0 means unlimited.
 *
 * Order (first match wins): exemption → per-user override → global.
 * The result then passes through `web357_lal_max_active_logins`.
 */
final class LimitResolver
{
    public const UNLIMITED = 0;
    public const OVERRIDE_META = 'web357_lal_max_active_logins';

    public static function isExempt(WP_User $user): bool
    {
        $exempt = LALEngine::$pluginSettings->get('exempt_admins') && user_can($user, 'manage_options');
        return (bool) apply_filters('web357_lal_is_exempt', $exempt, $user);
    }

    public static function resolve(WP_User $user): int
    {
        $limit = self::resolveUnfiltered($user);
        return max(0, (int) apply_filters('web357_lal_max_active_logins', $limit, $user));
    }

    /**
     * Stored override: null = site default, 0 = unlimited, n ≥ 1.
     */
    public static function override(int $userId): ?int
    {
        $raw = get_user_meta($userId, self::OVERRIDE_META, true);
        return ($raw === '' || $raw === false || !is_numeric($raw)) ? null : max(0, (int) $raw);
    }

    /**
     * @param int|null $value null clears the override.
     */
    public static function setOverride(int $userId, ?int $value): void
    {
        if ($value === null) {
            delete_user_meta($userId, self::OVERRIDE_META);
            return;
        }
        update_user_meta($userId, self::OVERRIDE_META, (string) max(0, $value));
    }

    private static function resolveUnfiltered(WP_User $user): int
    {
        if (self::isExempt($user)) {
            return self::UNLIMITED;
        }
        $override = self::override($user->ID);
        if ($override !== null) {
            return $override;
        }
        
        return (int) LALEngine::$pluginSettings->get('max_active_logins');
    }
}
