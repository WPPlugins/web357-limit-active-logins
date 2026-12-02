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
 * Display-only user-agent classification. Order matters: first match wins, so more specific
 * tokens (Edge, Opera, Samsung) come before the engines they embed (Chrome, Safari).
 */
final class UserAgentParser
{
    private const BROWSERS = [
        'Edge' => '/Edg(e|A|iOS)?\//',
        'Opera' => '/OPR\/|Opera/',
        'Samsung Internet' => '/SamsungBrowser\//',
        'Vivaldi' => '/Vivaldi\//',
        'Brave' => '/Brave\//',
        'Firefox' => '/Firefox\/|FxiOS\//',
        'Chrome' => '/Chrome\/|CriOS\//',
        'Safari' => '/Version\/[\d.]+.*Safari\//',
        'Internet Explorer' => '/MSIE |Trident\//',
    ];

    private const OSES = [
        'iOS' => '/iPhone|iPad|iPod/',
        'Android' => '/Android/',
        'Windows' => '/Windows/',
        'ChromeOS' => '/CrOS/',
        'macOS' => '/Macintosh|Mac OS X/',
        'Linux' => '/Linux/',
    ];

    /**
     * @return array{browser: string, os: string, device: string}
     */
    public static function parse(string $userAgent): array
    {
        return [
            'browser' => self::first(self::BROWSERS, $userAgent),
            'os' => self::first(self::OSES, $userAgent),
            'device' => self::device($userAgent),
        ];
    }

    private static function first(array $patterns, string $userAgent): string
    {
        foreach ($patterns as $name => $pattern) {
            if (preg_match($pattern, $userAgent)) {
                return $name;
            }
        }
        return 'Unknown';
    }

    private static function device(string $userAgent): string
    {
        if ($userAgent === '') {
            return 'Unknown';
        }
        if (preg_match('/iPad|Tablet|(Android(?!.*Mobile))/', $userAgent)) {
            return 'Tablet';
        }
        if (preg_match('/Mobi|iPhone|iPod|Android.*Mobile/', $userAgent)) {
            return 'Mobile';
        }
        if (preg_match('/bot|crawl|spider|curl|wget|python-requests/i', $userAgent)) {
            return 'Bot';
        }
        return 'Desktop';
    }
}
