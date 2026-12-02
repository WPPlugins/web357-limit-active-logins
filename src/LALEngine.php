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

/* ======================================================
 # Web357 Limit Active Logins for WordPress - v1.0.0 (free version)
 # -------------------------------------------------------
 # Author: Web357
 # Copyright © 2014-2026 Web357. All rights reserved.
 # License: GNU/GPLv3, http://www.gnu.org/licenses/gpl-3.0.html
 # Website: https://www.web357.com/limit-active-logins-wordpress-plugin
 # Support: https://www.web357.com/support
 # Last modified: Tuesday 20 October 2026, 02:34:45 AM
 ========================================================= */

declare(strict_types=1);

namespace Web357\WP\LimitActiveLogins;

defined('ABSPATH') || exit;

use Web357\WP\LimitActiveLogins\Hooks\AdminPageHook;
use Web357\WP\LimitActiveLogins\Hooks\LoginLimitHook;
use Web357\WP\LimitActiveLogins\Hooks\PluginInstallHook;
use Web357\WP\LimitActiveLogins\Hooks\ProfileOverrideHook;
use Web357\WP\LimitActiveLogins\Hooks\RegisterAdminEndpointsHook;
use Web357\WP\LimitActiveLogins\Hooks\SessionActivityHook;
use Web357\WP\LimitActiveLogins\Models\PluginSettings;

class LALEngine
{
    public static string $pluginName = 'web357-limit-active-logins';

    public static string $pluginVersion = '1.0.0';

    public static PluginSettings $pluginSettings;

    public static string $pluginFile = '';

    protected static ?LALEngine $instance = null;

    public function init(): void
    {
        static::$pluginFile = dirname(__DIR__) . '/' . static::$pluginName . '.php';
        static::$pluginSettings = new PluginSettings();

        if (is_admin()) {
            add_filter('plugin_action_links_' . plugin_basename(static::$pluginFile), [$this, 'displaySettingsLink']);
        }


        (new PluginInstallHook())->register();
        (new LoginLimitHook())->register();
        (new SessionActivityHook())->register();
        (new ProfileOverrideHook())->register();
        (new RegisterAdminEndpointsHook())->register();
        (new AdminPageHook())->register();

        if (defined('WP_CLI') && WP_CLI) {
            \WP_CLI::add_command('web357-lal', Cli\LalCommand::class);
        }
    }

    public function displaySettingsLink(array $links): array
    {
        $links[] = '<a href="' . esc_url(admin_url('admin.php?page=web357-lal#/settings')) . '">'
            . esc_html__('Settings', 'web357-limit-active-logins') . '</a>';
        return $links;
    }


    public static function getInstance(): LALEngine
    {
        if (!static::$instance) {
            static::$instance = new static();
            static::$instance->init();
        }
        return static::$instance;
    }
}
