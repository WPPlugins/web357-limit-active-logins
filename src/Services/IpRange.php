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
 * IP / CIDR helpers, ported from the Joomla extension's LimitactiveloginsHelper
 * (parseWhitelistedIps, isValidIpOrCidr, ipInRange, ipMatchesWhitelist).
 */
final class IpRange
{
    /**
     * Split a raw list (newline, comma or semicolon separated) into unique valid IP/CIDR entries.
     *
     * @return string[]
     */
    public static function parseList(?string $raw): array
    {
        if ($raw === null || trim($raw) === '') {
            return [];
        }
        $list = [];
        foreach (preg_split('/[\r\n,;]+/', $raw) as $entry) {
            $entry = trim($entry);
            if ($entry !== '' && !in_array($entry, $list, true) && self::isValid($entry)) {
                $list[] = $entry;
            }
        }
        return $list;
    }

    public static function isValid(string $entry): bool
    {
        $entry = trim($entry);
        if ($entry === '') {
            return false;
        }
        if (strpos($entry, '/') === false) {
            return filter_var($entry, FILTER_VALIDATE_IP) !== false;
        }
        [$subnet, $prefix] = explode('/', $entry, 2);
        if ($prefix === '' || !ctype_digit($prefix)) {
            return false;
        }
        $prefix = (int) $prefix;
        if (filter_var($subnet, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4) !== false) {
            return $prefix <= 32;
        }
        if (filter_var($subnet, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) !== false) {
            return $prefix <= 128;
        }
        return false;
    }

    /**
     * Whether $ip equals a single IP or falls inside a CIDR range. Mixed families never match.
     */
    public static function contains(string $range, string $ip): bool
    {
        $ip = trim($ip);
        $range = trim($range);
        if ($ip === '' || $range === '' || filter_var($ip, FILTER_VALIDATE_IP) === false) {
            return false;
        }
        if (strpos($range, '/') === false) {
            if (filter_var($range, FILTER_VALIDATE_IP) === false) {
                return false;
            }
            return inet_pton($ip) === inet_pton($range);
        }
        [$subnet, $prefix] = explode('/', $range, 2);
        if ($prefix === '' || !ctype_digit($prefix) || filter_var($subnet, FILTER_VALIDATE_IP) === false) {
            return false;
        }
        $prefix = (int) $prefix;
        $ipPacked = inet_pton($ip);
        $netPacked = inet_pton($subnet);
        if (strlen($ipPacked) !== strlen($netPacked) || $prefix > strlen($ipPacked) * 8) {
            return false;
        }
        $fullBytes = intdiv($prefix, 8);
        $remainderBits = $prefix % 8;
        if ($fullBytes > 0 && substr($ipPacked, 0, $fullBytes) !== substr($netPacked, 0, $fullBytes)) {
            return false;
        }
        if ($remainderBits === 0) {
            return true;
        }
        $mask = (0xff << (8 - $remainderBits)) & 0xff;
        return (ord($ipPacked[$fullBytes]) & $mask) === (ord($netPacked[$fullBytes]) & $mask);
    }

    /**
     * @param string[]|string $ranges A parsed list or a raw list string.
     */
    public static function matchesAny($ranges, string $ip): bool
    {
        if (is_string($ranges)) {
            $ranges = self::parseList($ranges);
        }
        foreach ($ranges as $range) {
            if (self::contains($range, $ip)) {
                return true;
            }
        }
        return false;
    }
}
