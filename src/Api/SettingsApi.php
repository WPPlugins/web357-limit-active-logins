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

use Web357\WP\LimitActiveLogins\LALEngine;
use Web357\WP\LimitActiveLogins\Models\SettingsModel;
use Web357\WP\LimitActiveLogins\Services\ClientIp;

class SettingsApi extends AdminApiAbstract
{
    protected string $namespace = 'settings';

    protected array $endpoints = [
        'get' => ['method' => 'GET'],
        'save' => ['method' => 'POST'],
    ];

    public function actionGet(): array
    {
        return [
            'settings' => (new SettingsModel())->getSettings(),
            'meta' => self::meta(),
        ];
    }

    public function actionSave(): array
    {
        return [
            'settings' => (new SettingsModel())->saveSettings($this->body()),
            'meta' => self::meta(),
            'message' => __('Settings saved.', 'web357-limit-active-logins'),
        ];
    }

    public static function meta(): array
    {
        $roles = [];
        foreach (wp_roles()->get_names() as $slug => $name) {
            $roles[] = ['value' => $slug, 'label' => translate_user_role($name)];
        }
        ClientIp::reset();
        return [
            'roles' => $roles,
            'currentIp' => ClientIp::current(),
            'remoteAddr' => isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : '',
            // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotValidated -- only checks header presence.
            'forwardingHeaderPresent' => ClientIp::hasForwardingHeaders($_SERVER),
        ];
    }
}
