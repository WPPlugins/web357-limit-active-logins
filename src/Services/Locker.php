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

/**
 * MySQL named locks serialising the count-then-decide step of concurrent logins.
 * Locks are connection-scoped, so an early exit can never leak one: MySQL drops them when
 * the request's connection closes. If GET_LOCK is unavailable we proceed unlocked.
 */
final class Locker
{
    /** @var array<string, true> */
    private static array $held = [];

    public static function acquire(string $name, int $timeoutSeconds = 5): bool
    {
        global $wpdb;
        $lock = self::lockName($name);
        if (isset(self::$held[$lock])) {
            return true;
        }
        $wpdb->suppress_errors(true);
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- advisory lock, not data.
        $got = $wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, %d)', $lock, $timeoutSeconds));
        $wpdb->suppress_errors(false);
        if ((string) $got === '1') {
            self::$held[$lock] = true;
            return true;
        }
        do_action('web357_lal_lock_failed', $name);
        return false;
    }

    public static function release(string $name): void
    {
        global $wpdb;
        $lock = self::lockName($name);
        if (!isset(self::$held[$lock])) {
            return;
        }
        unset(self::$held[$lock]);
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- advisory lock, not data.
        $wpdb->query($wpdb->prepare('SELECT RELEASE_LOCK(%s)', $lock));
    }

    public static function releaseAll(): void
    {
        global $wpdb;
        foreach (array_keys(self::$held) as $lock) {
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- advisory lock, not data.
            $wpdb->query($wpdb->prepare('SELECT RELEASE_LOCK(%s)', $lock));
        }
        self::$held = [];
    }

    /** Lock names are server-wide in MySQL: scope them to this site (max 64 chars). */
    private static function lockName(string $name): string
    {
        global $wpdb;
        return 'w357lal_' . substr(md5(DB_NAME . $wpdb->prefix), 0, 12) . '_' . substr($name, 0, 40);
    }
}
