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

namespace Web357\WP\LimitActiveLogins\Migrations;

defined('ABSPATH') || exit;

class Migration00000001CreateMigrationTable extends MigrationAbstract
{
    public function update(): void
    {
        global $wpdb;
        $tableName = $wpdb->prefix . 'web357_lal_migrations';
        $charsetCollate = $wpdb->get_charset_collate();
        $this->createOrUpdateTable("CREATE TABLE {$tableName} (
                id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
                migration varchar(191) NOT NULL,
                created_at datetime NOT NULL,
                PRIMARY KEY  (id),
                UNIQUE KEY migration (migration)
            ) {$charsetCollate};");
    }
}
