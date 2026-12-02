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

namespace Web357\WP\LimitActiveLogins\Cli;

defined('ABSPATH') || exit;

use WP_CLI;
use WP_User;
use Web357\WP\LimitActiveLogins\Models\SettingsModel;
use Web357\WP\LimitActiveLogins\Services\LimitResolver;
use Web357\WP\LimitActiveLogins\Services\SessionAdmin;
use Web357\WP\LimitActiveLogins\Services\SessionStore;

/**
 * Manage active logins.
 */
class LalCommand
{
    /**
     * List active sessions.
     *
     * ## OPTIONS
     *
     * [<user>]
     * : Only this user (ID, email or username). `--user` is a WP-CLI global flag, hence positional.
     *
     * [--format=<format>]
     * : table, json or csv.
     * ---
     * default: table
     * options:
     *   - table
     *   - json
     *   - csv
     * ---
     *
     * ## EXAMPLES
     *
     *     wp web357-lal sessions jane@example.com
     *
     * @param array $args
     * @param array $assoc
     */
    public function sessions($args, $assoc): void
    {
        $rows = [];
        if (isset($args[0])) {
            $user = $this->user((string) $args[0]);
            foreach (SessionStore::forUser($user->ID)->all() as $verifier => $session) {
                $rows[] = SessionAdmin::row($user, $verifier, $session, false);
            }
        } else {
            $rows = SessionAdmin::list(['per_page' => 200000])['items'];
        }
        $rows = array_map(static function (array $row) {
            $row['login'] = gmdate('Y-m-d H:i:s', $row['login']);
            $row['last_seen'] = gmdate('Y-m-d H:i:s', $row['last_seen']);
            return $row;
        }, $rows);
        WP_CLI\Utils\format_items($assoc['format'] ?? 'table', $rows, ['id', 'user_id', 'user_login', 'ip', 'browser', 'os', 'device', 'login', 'last_seen']);
    }

    /**
     * End sessions of a user.
     *
     * ## OPTIONS
     *
     * <user>
     * : User ID, email or username.
     *
     * [--session=<id>]
     * : End only this session (the id shown by `sessions`).
     *
     * @param array $args
     * @param array $assoc
     */
    public function logout($args, $assoc): void
    {
        $user = $this->user((string) $args[0]);
        if (isset($assoc['session'])) {
            if (!SessionAdmin::endSession($user->ID, (string) $assoc['session'])) {
                WP_CLI::error('Session not found.');
            }
            WP_CLI::success('1 session ended.');
            return;
        }
        WP_CLI::success(sprintf('%d session(s) ended.', SessionAdmin::endUser($user)));
    }

    /**
     * End every session of every user.
     *
     * ## OPTIONS
     *
     * [--yes]
     * : Skip the confirmation.
     *
     * @subcommand logout-all
     *
     * @param array $args
     * @param array $assoc
     */
    public function logoutAll($args, $assoc): void
    {
        WP_CLI::confirm('End every active session of every user?', $assoc);
        WP_CLI::success(sprintf('%d session(s) ended.', SessionAdmin::endAllUsers()));
    }

    /**
     * Get or set a user's limit override.
     *
     * ## OPTIONS
     *
     * <action>
     * : get or set
     * ---
     * options:
     *   - get
     *   - set
     * ---
     *
     * <user>
     * : User ID, email or username.
     *
     * [<value>]
     * : For set: a number, "unlimited" or "default".
     *
     * ## EXAMPLES
     *
     *     wp web357-lal limit set admin unlimited
     *     wp web357-lal limit get jane
     *
     * @param array $args
     */
    public function limit($args): void
    {
        [$action, $identifier] = $args;
        $user = $this->user((string) $identifier);

        if ($action === 'get') {
            $override = LimitResolver::override($user->ID);
            $effective = LimitResolver::resolve($user);
            WP_CLI::line(sprintf(
                'override: %s, effective: %s',
                $override === null ? 'default' : ($override === 0 ? 'unlimited' : (string) $override),
                $effective === 0 ? 'unlimited' : (string) $effective
            ));
            return;
        }

        $value = (string) ($args[2] ?? '');
        if ($value === 'default') {
            LimitResolver::setOverride($user->ID, null);
        } elseif ($value === 'unlimited') {
            LimitResolver::setOverride($user->ID, LimitResolver::UNLIMITED);
        } elseif (ctype_digit($value) && (int) $value >= SettingsModel::MIN_LIMIT && (int) $value <= SettingsModel::MAX_LIMIT) {
            LimitResolver::setOverride($user->ID, (int) $value);
        } else {
            WP_CLI::error(sprintf('Value must be %d-%d, "unlimited" or "default".', SettingsModel::MIN_LIMIT, SettingsModel::MAX_LIMIT));
        }
        WP_CLI::success(sprintf('Limit for %s set to %s.', $user->user_login, $value));
    }

    private function user(string $identifier): WP_User
    {
        $user = SessionAdmin::findUser($identifier);
        if ($user === null) {
            WP_CLI::error(sprintf('User "%s" not found.', $identifier));
        }
        return $user;
    }
}
