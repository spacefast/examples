CREATE TABLE `{prefix}sp_clients` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`account` BIGINT NOT NULL,
	`label` VARCHAR(120) NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `account_queried` (`account`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_rooms` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`title` VARCHAR(90) NOT NULL,
	`account` BIGINT NOT NULL,
	`client` VARCHAR(120) NOT NULL,
	`archived` TINYINT(1) DEFAULT 0 NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `idx_account_archived` (`account`, `archived`),
	KEY `archived_queried` (`archived`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_deliveries` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`room` BIGINT UNSIGNED NOT NULL,
	`title` VARCHAR(90) NOT NULL,
	`asset` BIGINT NOT NULL,
	`outcome` VARCHAR(191) DEFAULT 'pending' NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `idx_room` (`room`),
	UNIQUE KEY `idx_asset` (`asset`, `_live`),
	KEY `outcome_queried` (`outcome`),
	CONSTRAINT `sp_deliveries_room_fk` FOREIGN KEY (`room`) REFERENCES `{prefix}sp_rooms` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_uploads` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`fileId` BIGINT NOT NULL,
	`uploader` BIGINT NOT NULL,
	`room` BIGINT UNSIGNED NOT NULL,
	`title` VARCHAR(90) NOT NULL,
	`delivery` BIGINT DEFAULT 0 NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `idx_uploader_room_delivery` (`uploader`, `room`, `delivery`),
	UNIQUE KEY `idx_uploader_fileId` (`uploader`, `fileId`, `_live`),
	KEY `delivery_queried` (`delivery`),
	KEY `fileId_queried` (`fileId`),
	CONSTRAINT `sp_uploads_room_fk` FOREIGN KEY (`room`) REFERENCES `{prefix}sp_rooms` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_feedback` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`delivery` BIGINT UNSIGNED NOT NULL,
	`entryKey` VARCHAR(125) NOT NULL,
	`account` BIGINT NOT NULL,
	`sender` VARCHAR(120) NOT NULL,
	`message` LONGTEXT NOT NULL,
	`kind` VARCHAR(191) NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	UNIQUE KEY `idx_delivery_entryKey` (`delivery`, `entryKey`, `_live`),
	KEY `entryKey_queried` (`entryKey`),
	CONSTRAINT `sp_feedback_delivery_fk` FOREIGN KEY (`delivery`) REFERENCES `{prefix}sp_deliveries` (`id`) ON DELETE RESTRICT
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
