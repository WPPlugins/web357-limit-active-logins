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

use ReflectionClass;
use Throwable;
use Web357\WP\LimitActiveLogins\LALEngine;
use Web357\WP\LimitActiveLogins\Migrations\MigrationInterface;
use Web357\WP\LimitActiveLogins\Services\ActiveUserIndex;
use Web357\WP\LimitActiveLogins\Services\LimitResolver;

class PluginInstallHook implements HookInterface
{
    public const SWEEP_CRON = 'web357_lal_sweep_index';

    private bool $hasMigrationTableBeenCreated = false;

    public function register(): void
    {
        add_action(self::SWEEP_CRON, [ActiveUserIndex::class, 'sweep']);
        if (LALEngine::$pluginSettings->pluginVersion !== LALEngine::$pluginVersion && (is_admin() || defined('WP_CLI'))) {
            add_action('plugins_loaded', [$this, 'runMigrations'], 10, 0);
        }
    }

    public static function onPluginInstall(): void
    {
        (new self())->runMigrations();
        if (!wp_next_scheduled(self::SWEEP_CRON)) {
            wp_schedule_event(time() + HOUR_IN_SECONDS, 'daily', self::SWEEP_CRON);
        }
        
    }

    public static function onPluginDeactivate(): void
    {
        wp_clear_scheduled_hook(self::SWEEP_CRON);
    }

    public static function onPluginUninstall(): void
    {
        wp_clear_scheduled_hook(self::SWEEP_CRON);
        if (LALEngine::$pluginSettings->get('keep_data_on_uninstall')) {
            return;
        }
        global $wpdb;
        foreach ([$wpdb->prefix . 'web357_lal_migrations', ActiveUserIndex::table()] as $table) {
            // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared, WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.DirectDatabaseQuery.SchemaChange -- uninstall DDL on plugin-owned, WP-prefixed tables.
            $wpdb->query('DROP TABLE IF EXISTS `' . esc_sql($table) . '`');
        }
        delete_metadata('user', 0, LimitResolver::OVERRIDE_META, '', true);
        LALEngine::$pluginSettings->delete();
    }

    public function runMigrations(): void
    {
        $files = glob(dirname(__DIR__) . '/Migrations/Migration[0-9]*.php') ?: [];
        sort($files, SORT_STRING);

        foreach ($files as $file) {
            $baseClassName = basename($file, '.php');
            if ($this->hasMigrationBeenApplied($baseClassName)) {
                continue;
            }
            $reflection = new ReflectionClass('Web357\\WP\\LimitActiveLogins\\Migrations\\' . $baseClassName);
            if (!$reflection->implementsInterface(MigrationInterface::class)) {
                continue;
            }
            try {
                /** @var MigrationInterface $migration */
                $migration = $reflection->newInstance();
                $migration->update();
                $this->markMigrationAsApplied($baseClassName);
            } catch (Throwable $e) {
                if (defined('WP_DEBUG') && WP_DEBUG) {
                    error_log('[web357-lal] Migration failed: ' . $baseClassName . ' - ' . $e->getMessage()); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- gated behind WP_DEBUG.
                }
                return;
            }
        }
        LALEngine::$pluginSettings->update(['pluginVersion' => LALEngine::$pluginVersion]);
    }

    private function hasMigrationBeenApplied(string $migrationName): bool
    {
        global $wpdb;
        $table = esc_sql($wpdb->prefix . 'web357_lal_migrations');
        if (!$this->hasMigrationTableBeenCreated) {
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- schema lookup.
            $this->hasMigrationTableBeenCreated = $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $table)) === $table;
        }
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- plugin-owned table; value bound via prepare().
        return $this->hasMigrationTableBeenCreated && (bool) $wpdb->get_var($wpdb->prepare("SELECT COUNT(id) FROM `{$table}` WHERE migration = %s", $migrationName));
    }

    private function markMigrationAsApplied(string $migrationName): void
    {
        global $wpdb;
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off insert into plugin-owned table.
        $wpdb->insert($wpdb->prefix . 'web357_lal_migrations', [
            'migration' => $migrationName,
            'created_at' => current_time('mysql', true),
        ]);
        $this->hasMigrationTableBeenCreated = true;
    }
}
