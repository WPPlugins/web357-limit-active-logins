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

namespace Web357\WP\LimitActiveLogins\Models;

defined('ABSPATH') || exit;

class PluginSettings
{
    public const OPTION = 'web357_lal_settings';

    public string $pluginVersion = '';

    public string $pluginPath = '';

    public array $settings = [];

    public function __construct()
    {
        $this->pluginPath = dirname(__DIR__, 2);
        $this->load();
    }

    public static function defaults(): array
    {
        $defaults = [
            'max_active_logins' => 1,
            'login_mode' => 'block',
            'idle_threshold_minutes' => 30,
            'exempt_admins' => true,
            'ip_mode' => 'direct',
            'trusted_proxies' => '',
            'keep_data_on_uninstall' => false,
        ];
        return $defaults;
    }

    public function load(): void
    {
        $saved = get_option(self::OPTION, []);
        $saved = is_array($saved) ? $saved : [];
        $this->pluginVersion = (string) ($saved['pluginVersion'] ?? '');
        $this->settings = array_merge(static::defaults(), array_intersect_key($saved, static::defaults()));
    }

    /**
     * @return mixed
     */
    public function get(string $key)
    {
        return $this->settings[$key] ?? null;
    }

    /**
     * Merge raw values into the stored option. Callers are responsible for validation
     * (see SettingsModel); this also persists internal keys such as pluginVersion.
     */
    public function update(array $values): void
    {
        $saved = get_option(self::OPTION, []);
        update_option(self::OPTION, array_merge(is_array($saved) ? $saved : [], $values), false);
        $this->load();
    }

    public function delete(): void
    {
        delete_option(self::OPTION);
    }

    public function isPluginActive(string $pluginName): bool
    {
        if (!function_exists('is_plugin_active')) {
            include_once ABSPATH . 'wp-admin/includes/plugin.php';
        }
        return is_plugin_active($pluginName . '/' . $pluginName . '.php');
    }
}
