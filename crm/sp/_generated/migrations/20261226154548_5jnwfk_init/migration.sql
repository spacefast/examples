CREATE TABLE `{prefix}sp_contacts` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(100) NOT NULL,
	`company` VARCHAR(100) NOT NULL,
	`email` VARCHAR(191) NOT NULL,
	`revision` BIGINT NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	UNIQUE KEY `email_unique` (`email`, `_live`),
	KEY `deletedAt_idx` (`deletedAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_deals` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`contactId` BIGINT UNSIGNED NOT NULL,
	`title` VARCHAR(120) NOT NULL,
	`cents` BIGINT NOT NULL,
	`stage` VARCHAR(191) NOT NULL,
	`nextStep` VARCHAR(160) NOT NULL,
	`revision` BIGINT NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `stage_queried` (`stage`),
	CONSTRAINT `sp_deals_contactId_fk` FOREIGN KEY (`contactId`) REFERENCES `{prefix}sp_contacts` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_activity` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`eventKey` VARCHAR(191) NOT NULL,
	`contactId` BIGINT UNSIGNED NOT NULL,
	`dealId` BIGINT UNSIGNED,
	`author` LONGTEXT NOT NULL,
	`message` LONGTEXT NOT NULL,
	`isNote` TINYINT(1) DEFAULT 0 NOT NULL,
	`at` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	UNIQUE KEY `eventKey_unique` (`eventKey`, `_live`),
	KEY `deletedAt_idx` (`deletedAt`),
	CONSTRAINT `sp_activity_contactId_fk` FOREIGN KEY (`contactId`) REFERENCES `{prefix}sp_contacts` (`id`) ON DELETE RESTRICT,
	CONSTRAINT `sp_activity_dealId_fk` FOREIGN KEY (`dealId`) REFERENCES `{prefix}sp_deals` (`id`) ON DELETE SET NULL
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
