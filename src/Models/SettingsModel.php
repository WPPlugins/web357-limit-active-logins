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

use InvalidArgumentException;
use Web357\WP\LimitActiveLogins\LALEngine;
use Web357\WP\LimitActiveLogins\Services\IpRange;

/**
 * Validates settings coming from the admin app. Unknown keys are discarded; invalid values
 * throw InvalidArgumentException naming the field so the API can report it.
 */
class SettingsModel
{
    public const MIN_LIMIT = 1;
    public const MAX_LIMIT = 2500;
    public const LOGIN_MODES = ['block', 'allow', 'logout_all'];
    public const IP_MODES = ['direct', 'cloudflare', 'custom'];

    public function getSettings(): array
    {
        return LALEngine::$pluginSettings->settings;
    }

    public function saveSettings(array $input): array
    {
        $clean = $this->validate($input);
        
        LALEngine::$pluginSettings->update($clean);
        
        return LALEngine::$pluginSettings->settings;
    }

    public function validate(array $input): array
    {
        $clean = [];
        $rules = $this->rules();
        foreach (array_intersect_key($input, $rules) as $key => $value) {
            $clean[$key] = $rules[$key]($value, $key);
        }
        return $clean;
    }

    /**
     * @return array<string, callable(mixed, string): mixed>
     */
    private function rules(): array
    {
        $rules = [
            'max_active_logins' => fn($v, $k) => self::int($v, $k, self::MIN_LIMIT, self::MAX_LIMIT),
            'login_mode' => fn($v, $k) => self::oneOf($v, $k, self::LOGIN_MODES),
            'idle_threshold_minutes' => fn($v, $k) => self::int($v, $k, 5, 43200),
            'exempt_admins' => fn($v) => self::bool($v),
            'ip_mode' => fn($v, $k) => self::oneOf($v, $k, self::IP_MODES),
            'trusted_proxies' => fn($v) => implode("\n", IpRange::parseList(is_string($v) ? $v : '')),
            'keep_data_on_uninstall' => fn($v) => self::bool($v),
        ];
        
        return $rules;
    }

    /**
     * @param mixed $value
     */
    public static function int($value, string $key, int $min, int $max): int
    {
        if (!is_numeric($value) || (int) $value != $value || $value < $min || $value > $max) {
            /* translators: 1: field name, 2: minimum, 3: maximum */
            throw new InvalidArgumentException(esc_html(sprintf(__('%1$s must be a whole number between %2$d and %3$d.', 'web357-limit-active-logins'), $key, $min, $max)));
        }
        return (int) $value;
    }

    /**
     * @param mixed $value
     */
    public static function oneOf($value, string $key, array $allowed): string
    {
        if (!is_string($value) || !in_array($value, $allowed, true)) {
            /* translators: 1: field name, 2: allowed values */
            throw new InvalidArgumentException(esc_html(sprintf(__('%1$s must be one of: %2$s.', 'web357-limit-active-logins'), $key, implode(', ', $allowed))));
        }
        return $value;
    }

    /**
     * @param mixed $value
     */
    public static function bool($value): bool
    {
        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    }

    /**
     * Keep only existing role slugs.
     *
     * @param mixed $value
     * @return string[]
     */
    public static function roles($value): array
    {
        $valid = array_keys(wp_roles()->roles);
        return array_values(array_intersect(array_map('strval', (array) $value), $valid));
    }

    
}
