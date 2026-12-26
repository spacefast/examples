CREATE TABLE `{prefix}sp_projects` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`title` VARCHAR(100) NOT NULL,
	`summary` LONGTEXT NOT NULL,
	`archived` TINYINT(1) DEFAULT 0 NOT NULL,
	`revision` BIGINT DEFAULT 1 NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `archived_queried` (`archived`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_tasks` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`project` BIGINT UNSIGNED NOT NULL,
	`title` VARCHAR(140) NOT NULL,
	`area` VARCHAR(60) NOT NULL,
	`owner` VARCHAR(80) NOT NULL,
	`details` LONGTEXT NOT NULL,
	`stage` VARCHAR(191) NOT NULL,
	`startDay` BIGINT NOT NULL,
	`dueDay` BIGINT NOT NULL,
	`revision` BIGINT DEFAULT 1 NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `idx_project` (`project`),
	KEY `stage_queried` (`stage`),
	CONSTRAINT `sp_tasks_project_fk` FOREIGN KEY (`project`) REFERENCES `{prefix}sp_projects` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
--> statement-breakpoint
CREATE TABLE `{prefix}sp_messages` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`task` BIGINT UNSIGNED NOT NULL,
	`authorId` BIGINT NOT NULL,
	`authorName` LONGTEXT NOT NULL,
	`body` LONGTEXT NOT NULL,
	`sentAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`author` BIGINT,
	`createdAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`updatedAt` CHAR(24) DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL,
	`deletedAt` CHAR(24),
	`deletedBy` BIGINT,
	`deletedGroup` VARCHAR(36),
	`_live` TINYINT(1) DEFAULT 1,
	PRIMARY KEY (`id`),
	KEY `deletedAt_idx` (`deletedAt`),
	KEY `idx_task` (`task`),
	CONSTRAINT `sp_messages_task_fk` FOREIGN KEY (`task`) REFERENCES `{prefix}sp_tasks` (`id`) ON DELETE RESTRICT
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
