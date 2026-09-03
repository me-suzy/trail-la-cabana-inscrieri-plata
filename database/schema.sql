CREATE TABLE registrations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reference VARCHAR(32) NOT NULL UNIQUE,
  status ENUM('PENDING_PAYMENT','BANK_TRANSFER_PENDING','PAID','CANCELLED','EXPIRED') NOT NULL,
  full_name VARCHAR(160) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  birth_date DATE NOT NULL,
  gender ENUM('F','M') NOT NULL,
  race_code ENUM('21','11','3') NOT NULL,
  package_code ENUM('no','shirt') NOT NULL,
  shirt_cut ENUM('Feminin','Masculin') NULL,
  shirt_size ENUM('XS','S','M','L','XL','XXL') NULL,
  voucher_code VARCHAR(64) NULL,
  amount_expected INT UNSIGNED NOT NULL COMMENT 'Bani, nu lei',
  currency CHAR(3) NOT NULL DEFAULT 'RON',
  payment_method ENUM('card','bank') NOT NULL,
  stripe_checkout_session_id VARCHAR(255) NULL UNIQUE,
  stripe_payment_intent_id VARCHAR(255) NULL UNIQUE,
  paid_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status_created (status, created_at),
  INDEX idx_email (email)
);

CREATE TABLE vouchers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(64) NOT NULL UNIQUE,
  type ENUM('PERCENT','FREE_SHIRT') NOT NULL,
  percent_off TINYINT UNSIGNED NULL,
  max_uses INT UNSIGNED NULL,
  uses_count INT UNSIGNED NOT NULL DEFAULT 0,
  valid_from DATETIME NULL,
  valid_until DATETIME NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  stripe_promotion_code_id VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE stripe_events (
  stripe_event_id VARCHAR(255) PRIMARY KEY,
  event_type VARCHAR(100) NOT NULL,
  processed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO vouchers (code, type, percent_off, max_uses)
VALUES ('VPXMXBCB', 'PERCENT', 50, 1), ('JU76FHD5', 'FREE_SHIRT', NULL, 1);
