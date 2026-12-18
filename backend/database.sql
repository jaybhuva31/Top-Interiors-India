-- IMI Advertising - Vendor Dashboard MySQL Schema
-- Database: imi_vendor_dashboard

CREATE DATABASE IF NOT EXISTS `imi_vendor_dashboard`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `imi_vendor_dashboard`;

CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL UNIQUE,
  `slug` VARCHAR(140) NOT NULL UNIQUE,
  `group_name` VARCHAR(120) NOT NULL DEFAULT 'Construction & Execution',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `role` VARCHAR(40) NOT NULL DEFAULT 'Vendor/Supplier',
  `full_name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(190) NOT NULL UNIQUE,
  `mobile` VARCHAR(20) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `state` VARCHAR(100) NULL,
  `city` VARCHAR(100) NULL,
  `category_id` INT NULL,
  `avatar_url` VARCHAR(500) NULL,
  `referral_code` VARCHAR(32) NOT NULL UNIQUE,
  `referred_by_user_id` INT NULL,
  `membership_plan` VARCHAR(32) NOT NULL DEFAULT 'free',
  `membership_expires_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_users_category` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_users_referrer` FOREIGN KEY (`referred_by_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `vendor_listings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `listing_type` VARCHAR(40) NOT NULL DEFAULT 'Company',
  `company_name` VARCHAR(200) NOT NULL,
  `gstin` VARCHAR(30) NULL,
  `established_since` VARCHAR(10) NULL,
  `parent_company` VARCHAR(200) NULL,
  `legal_doc_url` VARCHAR(500) NULL,
  `logo_url` VARCHAR(500) NULL,
  `banner_url` VARCHAR(500) NULL,
  `gallery_urls` JSON NULL,
  `about` TEXT NOT NULL,
  `contact_no` VARCHAR(30) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `address` VARCHAR(400) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `area` VARCHAR(150) NOT NULL,
  `zipcode` VARCHAR(20) NOT NULL,
  `website` VARCHAR(300) NULL,
  `category_id` INT NULL,
  `brands` JSON NULL,
  `tags` JSON NULL,
  `business_hours` JSON NULL,
  `social_links` JSON NULL,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `is_demo` TINYINT(1) NOT NULL DEFAULT 0,
  `views_count` INT NOT NULL DEFAULT 0,
  `calls_count` INT NOT NULL DEFAULT 0,
  `whatsapp_count` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_listings_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_listings_category` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `category_requests` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `requested_name` VARCHAR(150) NOT NULL,
  `reason` TEXT NOT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'pending',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_cat_req_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `rfqs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rfq_number` VARCHAR(40) NOT NULL UNIQUE,
  `requester_user_id` INT NOT NULL,
  `category_id` INT NULL,
  `scope_of_work` TEXT NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `delivery_address` VARCHAR(400) NOT NULL,
  `pincode` VARCHAR(12) NULL,
  `estimated_budget` DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
  `apply_till` DATE NOT NULL,
  `delivery_date` DATE NOT NULL,
  `attachments` JSON NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'open',
  `is_demo` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_rfqs_user` FOREIGN KEY (`requester_user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rfqs_category` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `rfq_applications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rfq_id` INT NOT NULL,
  `vendor_listing_id` INT NOT NULL,
  `quoted_amount` DECIMAL(14, 2) NOT NULL,
  `proposal_note` TEXT NOT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'open',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_rfq_vendor` (`rfq_id`, `vendor_listing_id`),
  CONSTRAINT `fk_rfq_app_rfq` FOREIGN KEY (`rfq_id`) REFERENCES `rfqs`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rfq_app_listing` FOREIGN KEY (`vendor_listing_id`) REFERENCES `vendor_listings`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `vendor_listing_id` INT NOT NULL,
  `sender_user_id` INT NULL,
  `sender_name` VARCHAR(150) NOT NULL,
  `sender_email` VARCHAR(190) NOT NULL,
  `sender_mobile` VARCHAR(30) NOT NULL,
  `subject` VARCHAR(200) NOT NULL,
  `message` TEXT NOT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'new',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_inquiries_listing` FOREIGN KEY (`vendor_listing_id`) REFERENCES `vendor_listings`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_inquiries_sender` FOREIGN KEY (`sender_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `reviews` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `vendor_listing_id` INT NOT NULL,
  `author_user_id` INT NOT NULL,
  `rating` TINYINT NOT NULL,
  `comment` TEXT NOT NULL,
  `vendor_reply` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_reviews_listing` FOREIGN KEY (`vendor_listing_id`) REFERENCES `vendor_listings`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reviews_author` FOREIGN KEY (`author_user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `favorites` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `vendor_listing_id` INT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_user_favorite` (`user_id`, `vendor_listing_id`),
  CONSTRAINT `fk_favorites_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_favorites_listing` FOREIGN KEY (`vendor_listing_id`) REFERENCES `vendor_listings`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `magazine_orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `plan_type` VARCHAR(40) NOT NULL,
  `edition_label` VARCHAR(120) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `payment_status` VARCHAR(32) NOT NULL DEFAULT 'paid',
  `transaction_ref` VARCHAR(64) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_magazine_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `membership_orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `plan_key` VARCHAR(32) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `payment_status` VARCHAR(32) NOT NULL DEFAULT 'paid',
  `transaction_ref` VARCHAR(64) NOT NULL,
  `valid_until` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_membership_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `support_tickets` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ticket_number` VARCHAR(40) NOT NULL UNIQUE,
  `user_id` INT NOT NULL,
  `message` TEXT NOT NULL,
  `screenshot_url` VARCHAR(500) NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'open',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_tickets_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `password_resets` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `contact_value` VARCHAR(190) NOT NULL,
  `otp_code` VARCHAR(12) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_pwd_reset_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;
