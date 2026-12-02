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

use Web357\WP\LimitActiveLogins\Api\SessionsApi;
use Web357\WP\LimitActiveLogins\Api\SettingsApi;

class RegisterAdminEndpointsHook implements HookInterface
{
    public function register(): void
    {
        if (!is_admin()) {
            return;
        }
        (new SettingsApi())->register();
        (new SessionsApi())->register();
        
    }
}
