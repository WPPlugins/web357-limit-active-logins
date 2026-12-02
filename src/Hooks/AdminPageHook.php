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

use Web357\WP\LimitActiveLogins\Api\AdminApiAbstract;
use Web357\WP\LimitActiveLogins\LALEngine;

class AdminPageHook implements HookInterface
{
    public const PAGE = 'web357-lal';

    public function register(): void
    {
        add_action('admin_menu', [$this, 'registerAdminMenu']);
    }

    public function registerAdminMenu(): void
    {
        $title = __('Limit Active Logins', 'web357-limit-active-logins');
        add_menu_page($title, __('Active Logins', 'web357-limit-active-logins'), 'manage_options', self::PAGE, [$this, 'renderPluginPage'], 'dashicons-groups', 71);

        $screens = [
            '' => __('Dashboard', 'web357-limit-active-logins'),
            '#/sessions' => __('Active Sessions', 'web357-limit-active-logins'),
            '#/settings' => __('Settings', 'web357-limit-active-logins'),
        ];
        foreach ($screens as $hash => $label) {
            add_submenu_page(self::PAGE, $label, $label, 'manage_options', self::PAGE . $hash, [$this, 'renderPluginPage']);
        }
    }

    public function renderPluginPage(): void
    {
        $base = plugins_url('', LALEngine::$pluginFile);
        $version = LALEngine::$pluginVersion;
        // Bust caches whenever the built bundle changes, not only on version bumps.
        $assetVersion = $version . '.' . (int) @filemtime(LALEngine::$pluginSettings->pluginPath . '/public/js/lal-admin.js');
        wp_enqueue_script('web357-lal-admin', $base . '/public/js/lal-admin.js', ['wp-i18n', 'react', 'react-dom', 'react-jsx-runtime'], $assetVersion, true);
        wp_set_script_translations('web357-lal-admin', 'web357-limit-active-logins', LALEngine::$pluginSettings->pluginPath . '/languages');
        wp_enqueue_style('web357-lal-admin', $base . '/public/css/lal-admin.css', [], $assetVersion);
        $data = [
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce(AdminApiAbstract::NONCE_ACTION),
            'version' => $version,
            'profileUrl' => admin_url('user-edit.php'),
            'imagesUrl' => $base . '/public/images/',
        ];
        
        wp_localize_script('web357-lal-admin', 'web357LimitActiveLogins', $data);
        // .wp-header-end stays outside the React root: WordPress moves admin notices (from any plugin)
        // to just after it, and must never insert them into React-owned DOM. The page's h1 is rendered
        // by the app's top bar.
        echo '<div class="wrap"><hr class="wp-header-end"><div id="web357-lal-root"></div></div>';
    }
}
