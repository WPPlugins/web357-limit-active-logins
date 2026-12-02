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
use Throwable;
use Web357\WP\LimitActiveLogins\Hooks\HookInterface;

/**
 * admin-ajax endpoints for the admin app: `web357_lal_{namespace}_{endpoint}`.
 * Every request needs the `web357_lal_admin` nonce AND manage_options.
 * Responses: {success, data, message}; 403 for auth failures, 400 for invalid input.
 */
abstract class AdminApiAbstract implements HookInterface
{
    public const ACTION_PREFIX = 'web357_lal_';
    public const NONCE_ACTION = 'web357_lal_admin';

    protected string $namespace = '';

    /** @var array<string, array{method: string}> */
    protected array $endpoints = [];

    public function register(): void
    {
        foreach (array_keys($this->endpoints) as $endpoint) {
            add_action('wp_ajax_' . self::ACTION_PREFIX . $this->namespace . '_' . $endpoint, [$this, 'handleRequest']);
        }
    }

    public function handleRequest(): void
    {
        $nonce = isset($_SERVER['HTTP_X_WP_NONCE']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_X_WP_NONCE'])) : '';
        if (!wp_verify_nonce($nonce, self::NONCE_ACTION) || !current_user_can('manage_options')) {
            wp_send_json(['success' => false, 'message' => __('You are not allowed to do this.', 'web357-limit-active-logins')], 403);
        }

        $action = substr(current_action(), strlen('wp_ajax_' . self::ACTION_PREFIX . $this->namespace . '_'));
        $method = isset($_SERVER['REQUEST_METHOD']) ? sanitize_text_field(wp_unslash($_SERVER['REQUEST_METHOD'])) : '';
        if (($this->endpoints[$action]['method'] ?? '') !== $method) {
            wp_send_json(['success' => false, 'message' => __('Invalid request.', 'web357-limit-active-logins')], 400);
        }

        try {
            $data = $this->{'action' . ucfirst($action)}();
        } catch (InvalidArgumentException $e) {
            wp_send_json(['success' => false, 'message' => $e->getMessage()], 400);
            return;
        } catch (Throwable $e) {
            // Never send internals (SQL, paths) to the browser.
            if (defined('WP_DEBUG') && WP_DEBUG) {
                error_log('[web357-lal] ' . $action . ': ' . $e->getMessage()); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- gated behind WP_DEBUG.
            }
            wp_send_json(['success' => false, 'message' => __('Something went wrong. Please try again.', 'web357-limit-active-logins')], 500);
            return;
        }
        // Outside the try: wp_send_json() dies, and its die-exception (tests, some hosts) must not be caught.
        $message = $data['message'] ?? '';
        unset($data['message']);
        wp_send_json(['success' => true, 'data' => $data, 'message' => $message]);
    }

    /**
     * Request body: JSON (the admin app), or form-encoded POST fields.
     */
    protected function body(): array
    {
        $data = json_decode((string) file_get_contents('php://input'), true);
        if (!is_array($data)) {
            // phpcs:ignore WordPress.Security.NonceVerification.Missing -- nonce verified in handleRequest(); values are sanitized per field by the caller.
            $data = $_POST ? wp_unslash(array_diff_key($_POST, ['action' => true])) : null;
        }
        if (!is_array($data)) {
            throw new InvalidArgumentException(esc_html__('Invalid request body.', 'web357-limit-active-logins'));
        }
        return $data;
    }

    /**
     * Sanitized query-string value.
     */
    protected function query(string $key, string $default = ''): string
    {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- nonce verified in handleRequest().
        return isset($_GET[$key]) ? sanitize_text_field(wp_unslash($_GET[$key])) : $default;
    }
}
