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

use WP_User;
use Web357\WP\LimitActiveLogins\Models\SettingsModel;
use Web357\WP\LimitActiveLogins\Services\LimitResolver;

/**
 * "Maximum active logins" override on the user profile screens, for users with edit_users.
 * Core verifies the update-user_{id} nonce before firing the save hooks.
 */
class ProfileOverrideHook implements HookInterface
{
    private const FIELD = 'web357_lal_override';

    public function register(): void
    {
        add_action('show_user_profile', [$this, 'render']);
        add_action('edit_user_profile', [$this, 'render']);
        add_action('personal_options_update', [$this, 'save']);
        add_action('edit_user_profile_update', [$this, 'save']);
    }

    public function render(WP_User $user): void
    {
        if (!current_user_can('edit_users') || !current_user_can('edit_user', $user->ID)) {
            return;
        }
        $override = LimitResolver::override($user->ID);
        $mode = $override === null ? 'default' : ($override === LimitResolver::UNLIMITED ? 'unlimited' : 'custom');
        ?>
        <h2><?php esc_html_e('Active logins', 'web357-limit-active-logins'); ?></h2>
        <table class="form-table" role="presentation">
            <tr>
                <th scope="row"><?php esc_html_e('Maximum active logins', 'web357-limit-active-logins'); ?></th>
                <td>
                    <fieldset>
                        <legend class="screen-reader-text"><?php esc_html_e('Maximum active logins', 'web357-limit-active-logins'); ?></legend>
                        <label><input type="radio" name="<?php echo esc_attr(self::FIELD); ?>[mode]" value="default" <?php checked($mode, 'default'); ?>> <?php esc_html_e('Use site default', 'web357-limit-active-logins'); ?></label><br>
                        <label><input type="radio" name="<?php echo esc_attr(self::FIELD); ?>[mode]" value="unlimited" <?php checked($mode, 'unlimited'); ?>> <?php esc_html_e('Unlimited', 'web357-limit-active-logins'); ?></label><br>
                        <label>
                            <input type="radio" name="<?php echo esc_attr(self::FIELD); ?>[mode]" value="custom" <?php checked($mode, 'custom'); ?>>
                            <?php esc_html_e('Custom:', 'web357-limit-active-logins'); ?>
                        </label>
                        <input type="number" class="small-text" min="<?php echo esc_attr((string) SettingsModel::MIN_LIMIT); ?>" max="<?php echo esc_attr((string) SettingsModel::MAX_LIMIT); ?>"
                               name="<?php echo esc_attr(self::FIELD); ?>[value]" value="<?php echo esc_attr($mode === 'custom' ? (string) $override : ''); ?>"
                               aria-label="<?php esc_attr_e('Custom maximum active logins', 'web357-limit-active-logins'); ?>">
                    </fieldset>
                </td>
            </tr>
        </table>
        <?php
    }

    public function save(int $userId): void
    {
        // phpcs:ignore WordPress.Security.NonceVerification.Missing -- core checked update-user_{id} before firing this hook.
        if (!current_user_can('edit_users') || !current_user_can('edit_user', $userId) || !isset($_POST[self::FIELD]) || !is_array($_POST[self::FIELD])) {
            return;
        }
        // phpcs:ignore WordPress.Security.NonceVerification.Missing -- see above.
        $input = map_deep(wp_unslash($_POST[self::FIELD]), 'sanitize_text_field');
        switch ($input['mode'] ?? 'default') {
            case 'unlimited':
                LimitResolver::setOverride($userId, LimitResolver::UNLIMITED);
                break;
            case 'custom':
                $value = (int) ($input['value'] ?? 0);
                if ($value >= SettingsModel::MIN_LIMIT && $value <= SettingsModel::MAX_LIMIT) {
                    LimitResolver::setOverride($userId, $value);
                }
                break;
            default:
                LimitResolver::setOverride($userId, null);
        }
    }
}
