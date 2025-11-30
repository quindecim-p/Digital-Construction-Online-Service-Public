CREATE TABLE `users` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `login` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL,
  `registration_date` DATETIME(6),
  `last_login_date` DATETIME(6),
  `locked` BIT(1) DEFAULT 0,
  `password_reset_token` VARCHAR(255),
  `token_expiry_date` DATETIME(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_login` (`login`)
)

CREATE TABLE `personal_data` (
  `id` BIGINT NOT NULL,
  `first_name` VARCHAR(255) NOT NULL,
  `last_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone_number` VARCHAR(255) NOT NULL,
  `company_name` VARCHAR(255),
  `realtor_info` TEXT,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_personal_data_email` (`email`),
  UNIQUE KEY `uk_personal_data_phone` (`phone_number`),
  CONSTRAINT `fk_personal_data_users` FOREIGN KEY (`id`) REFERENCES `users` (`id`) ON DELETE CASCADE
)

CREATE TABLE `projects` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `seller_id` BIGINT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `address` VARCHAR(255) NOT NULL,
  `latitude` DOUBLE,
  `longitude` DOUBLE,
  `price` DECIMAL(38,2) NOT NULL,
  `house_area` DOUBLE NOT NULL,
  `plot_area` DOUBLE,
  `room_count` INT NOT NULL,
  `floor_count` INT,
  `status` VARCHAR(50) NOT NULL,
  `view_count` BIGINT DEFAULT 0,
  `created_at` DATETIME(6),
  `updated_at` DATETIME(6),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_projects_seller` FOREIGN KEY (`seller_id`) REFERENCES `users` (`id`)
)

CREATE TABLE `project_images` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT,
  `image_url` VARCHAR(255),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_project_images_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
)

CREATE TABLE `applications` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `buyer_id` BIGINT,
  `project_id` BIGINT,
  `closed_by_id` BIGINT,
  `status` VARCHAR(50),
  `submitted_at` DATETIME(6),
  `buyer_comment` TEXT,
  `chat_id` BINARY(16),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_applications_chat_id` (`chat_id`),
  CONSTRAINT `fk_applications_buyer` FOREIGN KEY (`buyer_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_applications_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `fk_applications_closer` FOREIGN KEY (`closed_by_id`) REFERENCES `users` (`id`)
)

CREATE TABLE `messages` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `application_id` BIGINT NOT NULL,
  `sender_id` BIGINT NOT NULL,
  `content` TEXT NOT NULL,
  `sent_at` DATETIME(6),
  `is_read` BIT(1) DEFAULT 0,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_messages_application` FOREIGN KEY (`application_id`) REFERENCES `applications` (`id`),
  CONSTRAINT `fk_messages_sender` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`)
)

CREATE TABLE `attachments` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `message_id` BIGINT NOT NULL,
  `original_file_name` VARCHAR(255) NOT NULL,
  `stored_file_name` VARCHAR(255) NOT NULL,
  `file_type` VARCHAR(255) NOT NULL,
  `size` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_attachments_message` (`message_id`),
  CONSTRAINT `fk_attachments_message` FOREIGN KEY (`message_id`) REFERENCES `messages` (`id`)
)

CREATE TABLE `reviews` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT,
  `author_id` BIGINT,
  `recipient_id` BIGINT,
  `rating` INT NOT NULL,
  `text` TEXT,
  `created_at` DATETIME(6),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_reviews_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `fk_reviews_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_reviews_recipient` FOREIGN KEY (`recipient_id`) REFERENCES `users` (`id`)
)

CREATE TABLE `comments` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT NOT NULL,
  `author_id` BIGINT NOT NULL,
  `parent_id` BIGINT,
  `text` TEXT NOT NULL,
  `created_at` DATETIME(6),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_comments_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `fk_comments_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_comments_parent` FOREIGN KEY (`parent_id`) REFERENCES `comments` (`id`)
)

CREATE TABLE `favorite_projects` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT,
  `project_id` BIGINT,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_favorites_user_project` (`user_id`, `project_id`),
  CONSTRAINT `fk_favorites_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_favorites_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
)

CREATE TABLE `reports` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `author_id` BIGINT NOT NULL,
  `content` TEXT NOT NULL,
  `status` VARCHAR(50) NOT NULL,
  `created_at` DATETIME(6),
  `resolved_at` DATETIME(6),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_reports_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`)
)

CREATE TABLE `notifications` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `message` VARCHAR(255) NOT NULL,
  `is_read` BIT(1) DEFAULT 0,
  `type` VARCHAR(50),
  `reference_id` BIGINT,
  `created_at` DATETIME(6),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
)

CREATE TABLE `project_views` (
  `project_id` BIGINT NOT NULL,
  `user_id` BIGINT NOT NULL,
  PRIMARY KEY (`project_id`, `user_id`),
  CONSTRAINT `fk_project_views_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `fk_project_views_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
)

CREATE TABLE `faq_items` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `question` TEXT NOT NULL,
  `answer` TEXT NOT NULL,
  `display_order` INT DEFAULT 0,
  PRIMARY KEY (`id`)
)

CREATE TABLE `site_content` (
  `id` VARCHAR(50) NOT NULL,
  `content` TEXT NOT NULL,
  PRIMARY KEY (`id`)
)