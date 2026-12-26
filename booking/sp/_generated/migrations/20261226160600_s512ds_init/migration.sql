CREATE TABLE `{prefix}sp_slots` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`hour` BIGINT NOT NULL,
	`revision` BIGINT NOT NULL,
	`state` VARCHAR(191) NOT NULL,
	`owner` BIGINT DEFAULT 0 NOT NULL,
	`client` VARCHAR(100) DEFAULT '' NOT NULL,
	`email` VARCHAR(191) DEFAULT '' NOT NULL,
	`session` VARCHAR(32) DEFAULT '' NOT NULL,
	`notes` LONGTEXT DEFAULT ('') NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	UNIQUE KEY `hour_unique` (`hour`, `_live`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `owner_queried` (`owner`),
	KEY `state_queried` (`state`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_schedule_history` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`hour` BIGINT NOT NULL,
	`revision` BIGINT NOT NULL,
	`actor` BIGINT NOT NULL,
	`change` VARCHAR(191) NOT NULL,
	`recordedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	UNIQUE KEY `idx_hour_revision` (`hour`, `revision`, `_live`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `{prefix}sp__revisions` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`collection` VARCHAR(64) NOT NULL,
	`pk` VARCHAR(191) NOT NULL,
	`version` BIGINT DEFAULT 1 NOT NULL,
	`op` VARCHAR(16) DEFAULT 'update' NOT NULL,
	`at` CHAR(24) NOT NULL,
	`userId` BIGINT,
	`schemaMigration` VARCHAR(191),
	`row` LONGTEXT NOT NULL,
	`changed` LONGTEXT,
	PRIMARY KEY (`id`),
	KEY `row` (`collection`, `pk`),
	UNIQUE KEY `row_version` (`collection`, `pk`, `version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
