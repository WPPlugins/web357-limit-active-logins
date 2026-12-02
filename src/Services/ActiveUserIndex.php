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
 * Which users currently have sessions. WP_Session_Tokens cannot enumerate sessions across
 * users under custom managers, so the admin list, group seat counting and "logout all users"
 * iterate this index and ask each user's manager for the actual sessions.
 */
final class ActiveUserIndex
{
    public static function table(): string
    {
        global $wpdb;
        return $wpdb->prefix . 'web357_lal_active_users';
    }

    public static function add(int $userId): void
    {
        global $wpdb;
        $table = esc_sql(self::table());
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- plugin-owned table, value bound via prepare().
        $wpdb->query($wpdb->prepare("INSERT INTO `{$table}` (user_id, last_login) VALUES (%d, %s) ON DUPLICATE KEY UPDATE last_login = VALUES(last_login)", $userId, gmdate('Y-m-d H:i:s')));
    }

    public static function remove(int $userId): void
    {
        global $wpdb;
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- plugin-owned table.
        $wpdb->delete(self::table(), ['user_id' => $userId], ['%d']);
    }

    public static function removeIfNoSessions(int $userId): void
    {
        if (SessionStore::forUser($userId)->count() === 0) {
            self::remove($userId);
        }
    }

    /**
     * Indexed user IDs, optionally restricted to users with any of $roles, most recent login first.
     * Rows whose user no longer has sessions are pruned as they're read.
     *
     * @param string[] $roles
     * @return int[]
     */
    public static function userIds(array $roles = []): array
    {
        global $wpdb;
        $table = esc_sql(self::table());
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- plugin-owned table, no user input.
        $ids = array_map('intval', $wpdb->get_col("SELECT user_id FROM `{$table}` ORDER BY last_login DESC"));

        $live = [];
        foreach ($ids as $userId) {
            $user = get_userdata($userId);
            if (!$user || SessionStore::forUser($userId)->count() === 0) {
                self::remove($userId);
                continue;
            }
            if ($roles && !array_intersect($roles, (array) $user->roles)) {
                continue;
            }
            $live[] = $userId;
        }
        return $live;
    }

    /**
     * Seed from user meta when the default manager is in use (users logged in before activation).
     */
    public static function seedFromUserMeta(): void
    {
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core WordPress filter.
        if (apply_filters('session_token_manager', 'WP_User_Meta_Session_Tokens') !== 'WP_User_Meta_Session_Tokens') {
            return;
        }
        global $wpdb;
        $table = esc_sql(self::table());
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- one-off seed on activation, no user input.
        $wpdb->query("INSERT IGNORE INTO `{$table}` (user_id, last_login) SELECT user_id, UTC_TIMESTAMP() FROM {$wpdb->usermeta} WHERE meta_key = 'session_tokens'");
    }

    /** Daily cron: drop rows for users without sessions. */
    public static function sweep(): void
    {
        self::userIds();
    }
}
