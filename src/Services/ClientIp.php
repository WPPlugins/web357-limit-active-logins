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

use Web357\WP\LimitActiveLogins\Data\CloudflareRanges;
use Web357\WP\LimitActiveLogins\LALEngine;

/**
 * Resolves the client IP without trusting forwarding headers from untrusted peers.
 */
final class ClientIp
{
    private const FALLBACK = '0.0.0.0';

    private static ?string $current = null;

    public static function current(): string
    {
        if (self::$current === null) {
            $settings = LALEngine::$pluginSettings;
            $ip = self::resolve(
                $_SERVER, // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotValidated -- resolve() reads specific keys and validates each with FILTER_VALIDATE_IP.
                (string) $settings->get('ip_mode'),
                IpRange::parseList((string) $settings->get('trusted_proxies')),
                (array) apply_filters('web357_lal_cloudflare_ranges', CloudflareRanges::RANGES)
            );
            $ip = (string) apply_filters('web357_lal_client_ip', $ip);
            self::$current = filter_var($ip, FILTER_VALIDATE_IP) !== false ? $ip : self::FALLBACK;
        }
        return self::$current;
    }

    /** Test seam: forget the per-request cache. */
    public static function reset(): void
    {
        self::$current = null;
    }

    /**
     * @param array    $server         $_SERVER-like array.
     * @param string   $mode           direct | cloudflare | custom
     * @param string[] $trustedProxies Parsed IP/CIDR list (custom mode).
     * @param string[] $cfRanges       Cloudflare ranges (cloudflare mode).
     */
    public static function resolve(array $server, string $mode, array $trustedProxies, array $cfRanges): string
    {
        $remote = self::valid($server['REMOTE_ADDR'] ?? '') ?? self::FALLBACK;

        if ($mode === 'cloudflare' && IpRange::matchesAny($cfRanges, $remote)) {
            return self::valid($server['HTTP_CF_CONNECTING_IP'] ?? '') ?? $remote;
        }

        if ($mode === 'custom' && IpRange::matchesAny($trustedProxies, $remote)) {
            // Walk right to left: the rightmost entries were appended by our own proxies;
            // anything left of the first untrusted hop may be client-forged.
            $chain = array_reverse(array_map('trim', explode(',', (string) ($server['HTTP_X_FORWARDED_FOR'] ?? ''))));
            foreach ($chain as $hop) {
                $hop = self::valid($hop);
                if ($hop === null) {
                    break;
                }
                if (!IpRange::matchesAny($trustedProxies, $hop)) {
                    return $hop;
                }
            }
        }

        return $remote;
    }

    /**
     * True when the request carries a forwarding header that Direct mode ignores (setup hint).
     */
    public static function hasForwardingHeaders(array $server): bool
    {
        return !empty($server['HTTP_CF_CONNECTING_IP']) || !empty($server['HTTP_X_FORWARDED_FOR']) || !empty($server['HTTP_X_REAL_IP']);
    }

    /**
     * @param mixed $ip
     */
    private static function valid($ip): ?string
    {
        $ip = is_string($ip) ? trim($ip) : '';
        return filter_var($ip, FILTER_VALIDATE_IP) !== false ? $ip : null;
    }
}
