CREATE TABLE `{prefix}sp__meta_articles` (
	`post_id` BIGINT UNSIGNED NOT NULL,
	`_live` TINYINT(1) DEFAULT 1,
	`summary` LONGTEXT,
	PRIMARY KEY (`post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_tickets` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`customerId` BIGINT NOT NULL,
	`customer` LONGTEXT NOT NULL,
	`subject` VARCHAR(140) NOT NULL,
	`preview` LONGTEXT NOT NULL,
	`assigneeId` BIGINT DEFAULT 0 NOT NULL,
	`assignee` LONGTEXT NOT NULL,
	`resolved` TINYINT(1) DEFAULT 0 NOT NULL,
	`updated` BIGINT NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `idx_customerId_updated` (`customerId`, `updated`),
	KEY `assigneeId_queried` (`assigneeId`),
	KEY `resolved_queried` (`resolved`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_messages` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`ticketId` BIGINT UNSIGNED NOT NULL,
	`author` LONGTEXT NOT NULL,
	`kind` VARCHAR(191) NOT NULL,
	`body` LONGTEXT NOT NULL,
	`sent` BIGINT NOT NULL,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `idx_ticketId_id` (`ticketId`, `id`),
	KEY `kind_queried` (`kind`),
	CONSTRAINT `sp_messages_ticketId_fk` FOREIGN KEY (`ticketId`) REFERENCES `{prefix}sp_tickets` (`id`) ON DELETE RESTRICT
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
