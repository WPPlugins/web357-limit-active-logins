<?php
/**
 * Plugin Name: Web357 Limit Active Logins
 * Plugin URI: https://www.web357.com/limit-active-logins-wordpress-plugin
 * Description: Limit how many devices can be logged in to the same WordPress account at the same time.
 * Version: 1.0.0
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * Author: Web357
 * Author URI: https://www.web357.com/
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: web357-limit-active-logins
 * Domain Path: /languages
 */

defined('ABSPATH') || exit;

spl_autoload_register(static function (string $class): void {
    $prefix = 'Web357\\WP\\LimitActiveLogins\\';
    if (strncmp($class, $prefix, strlen($prefix)) !== 0) {
        return;
    }
    $file = __DIR__ . '/src/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (is_file($file)) {
        require_once $file;
    }
});



use Web357\WP\LimitActiveLogins\LALEngine;
use Web357\WP\LimitActiveLogins\Hooks\PluginInstallHook;

LALEngine::getInstance();

register_activation_hook(__FILE__, [PluginInstallHook::class, 'onPluginInstall']);
register_deactivation_hook(__FILE__, [PluginInstallHook::class, 'onPluginDeactivate']);
register_uninstall_hook(__FILE__, [PluginInstallHook::class, 'onPluginUninstall']);


