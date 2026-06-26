-- MySQL Database Schema for STAR Care 360
-- Compatible with MySQL 5.7+ and MySQL 8.0+

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------
-- Table: users
-- -----------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL, -- Hashed or plain text depending on security. We will support custom hash validation.
  `role` ENUM('admin', 'teacher') NOT NULL DEFAULT 'teacher',
  `name` VARCHAR(100) NOT NULL,
  `classroom` VARCHAR(50) DEFAULT NULL, -- e.g., "ป.1/1", "ม.3/1"
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default accounts
-- Admin: admin / admin1234
-- ครูประจำชั้น ป.1/1: teacher.p1 / teacher1234
-- ครูประจำชั้น ม.3/1: teacher.m3 / teacher1234
INSERT INTO `users` (`username`, `password`, `role`, `name`, `classroom`) VALUES
('admin', 'admin1234', 'admin', 'ผู้ดูแลระบบหลัก (Admin)', ''),
('teacher.p1', 'teacher1234', 'teacher', 'คุณครู สุรวิทย์ วิเศษดี', 'ป.1/1'),
('teacher.m3', 'teacher1234', 'teacher', 'คุณครู รักไทย ใจงาม', 'ม.3/1');

-- -----------------------------------------------------
-- Table: students
-- -----------------------------------------------------
DROP TABLE IF EXISTS `students`;
CREATE TABLE `students` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(50) NOT NULL UNIQUE, -- ST001, ST002
  `citizen_id` VARCHAR(13) NOT NULL UNIQUE,
  `title` ENUM('เด็กชาย', 'เด็กหญิง', 'นาย', 'นางสาว') NOT NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) NOT NULL,
  `gender` ENUM('ชาย', 'หญิง') NOT NULL,
  `classroom` VARCHAR(50) NOT NULL, -- "ป.1/1", "ม.3/1"
  `number` INT NOT NULL,
  `phone` VARCHAR(15) DEFAULT NULL,
  `birth_date` DATE NOT NULL,
  `academic_year` VARCHAR(4) NOT NULL DEFAULT '2569',
  `status` ENUM('ใช้งาน', 'จำหน่าย', 'พักการเรียน') NOT NULL DEFAULT 'ใช้งาน',
  `parent_name` VARCHAR(150) NOT NULL,
  `parent_relationship` VARCHAR(50) NOT NULL,
  `parent_phone` VARCHAR(15) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (`classroom`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Sample Students matching class and room filters
INSERT INTO `students` (`student_id`, `citizen_id`, `title`, `first_name`, `last_name`, `gender`, `classroom`, `number`, `phone`, `birth_date`, `academic_year`, `status`, `parent_name`, `parent_relationship`, `parent_phone`) VALUES
('ST001', '1310100234111', 'เด็กชาย', 'ณัฐพล', 'ทองอินทร์', 'ชาย', 'ป.1/1', 1, '0891234567', '2562-05-12', '2569', 'ใช้งาน', 'สมชาย ทองอินทร์', 'บิดา', '0891234567'),
('ST002', '1310100456222', 'เด็กหญิง', 'กัญญา', 'ศรีสุข', 'หญิง', 'ป.1/1', 2, '0812345678', '2562-08-20', '2569', 'ใช้งาน', 'สมศรี ศรีสุข', 'มารดา', '0812345678'),
('ST003', '1310100567333', 'เด็กชาย', 'ธีรยุทธ', 'ชูจิตต์', 'ชาย', 'ม.3/1', 1, '0853456789', '2554-02-14', '2569', 'ใช้งาน', 'ธีระ ชูจิตต์', 'บิดา', '0853456789'),
('ST004', '1310100789444', 'เด็กหญิง', 'พิมพิลาศ', 'สุขุม', 'หญิง', 'ม.3/2', 1, '0924567890', '2554-11-30', '2569', 'ใช้งาน', 'วิภา สุขุม', 'ยาย', '0924567890');

-- -----------------------------------------------------
-- Table: screenings
-- -----------------------------------------------------
DROP TABLE IF EXISTS `screenings`;
CREATE TABLE `screenings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(50) NOT NULL,
  `date` DATE NOT NULL,
  `assessor` VARCHAR(100) NOT NULL,
  `learning_score` INT NOT NULL DEFAULT 0,
  `health_score` INT NOT NULL DEFAULT 0,
  `financial_score` INT NOT NULL DEFAULT 0,
  `safety_score` INT NOT NULL DEFAULT 0,
  `behavior_score` INT NOT NULL DEFAULT 0,
  `special_talent` TEXT DEFAULT NULL,
  `screening_group` ENUM('ปกติ', 'เสี่ยง', 'มีปัญหา', 'พิเศษ') NOT NULL DEFAULT 'ปกติ',
  `notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`student_id`) REFERENCES `students` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table: home_visits
-- -----------------------------------------------------
DROP TABLE IF EXISTS `home_visits`;
CREATE TABLE `home_visits` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(50) NOT NULL,
  `date` DATE NOT NULL,
  `assessor` VARCHAR(100) NOT NULL,
  `informant` VARCHAR(100) NOT NULL,
  `relationship` VARCHAR(50) NOT NULL,
  `family_status` ENUM('อยู่ร่วมกัน', 'แยกกันอยู่', 'หย่าร้าง', 'เสียชีวิต') NOT NULL,
  `father_occupation` VARCHAR(100) DEFAULT NULL,
  `mother_occupation` VARCHAR(100) DEFAULT NULL,
  `family_members_count` INT NOT NULL DEFAULT 1,
  `family_income` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `income_adequacy` ENUM('เพียงพอ', 'ไม่เพียงพอ') NOT NULL,
  `household_assets` TEXT DEFAULT NULL, -- Comma-separated or JSON string
  `internet_access` ENUM('มี', 'ไม่มี') NOT NULL DEFAULT 'มี',
  `housing_type` ENUM('บ้านเดี่ยว', 'ห้องแถว/ทาวน์เฮาส์', 'ห้องเช่า', 'เพิงชั่วคราว') NOT NULL,
  `housing_ownership` ENUM('ของตนเอง', 'เช่า', 'อาศัยผู้อื่น') NOT NULL,
  `housing_condition` ENUM('มั่นคงถาวร', 'ชำรุดทรุดโทรม', 'แออัด') NOT NULL,
  `travel_method` ENUM('เดินเท้า', 'รถรับส่งนักเรียน', 'รถจักรยานยนต์', 'รถยนต์ส่วนตัว') NOT NULL,
  `travel_distance` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `gps_coordinates` VARCHAR(100) NOT NULL DEFAULT '14.8879, 103.4936',
  `home_image` LONGTEXT DEFAULT NULL, -- Base64 or local server path image
  `visit_result_group` ENUM('ปกติ', 'ต้องการความช่วยเหลือเร่งด่วน', 'กลุ่มเสี่ยง') NOT NULL DEFAULT 'ปกติ',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`student_id`) REFERENCES `students` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample Home Visit
INSERT INTO `home_visits` (`student_id`, `date`, `assessor`, `informant`, `relationship`, `family_status`, `father_occupation`, `mother_occupation`, `family_members_count`, `family_income`, `income_adequacy`, `household_assets`, `internet_access`, `housing_type`, `housing_ownership`, `housing_condition`, `travel_method`, `travel_distance`, `gps_coordinates`, `visit_result_group`) VALUES
('ST001', '2569-06-10', 'คุณครู สุรวิทย์ วิเศษดี', 'สมชาย ทองอินทร์', 'บิดา', 'อยู่ร่วมกัน', 'รับจ้างทั่วไป', 'เกษตรกร', 4, 8500.00, 'ไม่เพียงพอ', 'พัดลม,โทรทัศน์,รถจักรยานยนต์', 'มี', 'บ้านเดี่ยว', 'ของตนเอง', 'มั่นคงถาวร', 'รถจักรยานยนต์', 1.80, '14.8912, 103.4951', 'กลุ่มเสี่ยง'),
('ST002', '2569-06-11', 'คุณครู สุรวิทย์ วิเศษดี', 'สมศรี ศรีสุข', 'มารดา', 'แยกกันอยู่', 'ค้าขาย', 'แม่บ้าน', 3, 12000.00, 'เพียงพอ', 'พัดลม,โทรทัศน์,ตู้เย็น,เครื่องซักผ้า', 'มี', 'ห้องเช่า', 'เช่า', 'ชำรุดทรุดโทรม', 'เดินเท้า', '0.50', '14.8850, 103.4890', 'ปกติ');

-- -----------------------------------------------------
-- Table: sdq_records
-- -----------------------------------------------------
DROP TABLE IF EXISTS `sdq_records`;
CREATE TABLE `sdq_records` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(50) NOT NULL,
  `date` DATE NOT NULL,
  `assessor_type` ENUM('ครู', 'นักเรียน', 'ผู้ปกครอง') NOT NULL,
  `assessor_name` VARCHAR(100) NOT NULL,
  `academic_year` VARCHAR(4) NOT NULL,
  `term` VARCHAR(5) NOT NULL,
  
  -- Scores breakdown
  `emotional_score` INT NOT NULL DEFAULT 0,
  `conduct_score` INT NOT NULL DEFAULT 0,
  `hyperactivity_score` INT NOT NULL DEFAULT 0,
  `peer_problems_score` INT NOT NULL DEFAULT 0,
  `prosocial_score` INT NOT NULL DEFAULT 0,
  
  -- Interpretations
  `int_emotional` VARCHAR(50) NOT NULL DEFAULT 'ปกติ',
  `int_conduct` VARCHAR(50) NOT NULL DEFAULT 'ปกติ',
  `int_hyperactivity` VARCHAR(50) NOT NULL DEFAULT 'ปกติ',
  `int_peer_problems` VARCHAR(50) NOT NULL DEFAULT 'ปกติ',
  `int_total_difficulties` VARCHAR(50) NOT NULL DEFAULT 'ปกติ',
  `int_prosocial` VARCHAR(50) NOT NULL DEFAULT 'ปกติ',
  `notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`student_id`) REFERENCES `students` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table: eq_records
-- -----------------------------------------------------
DROP TABLE IF EXISTS `eq_records`;
CREATE TABLE `eq_records` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(50) NOT NULL,
  `date` DATE NOT NULL,
  `academic_year` VARCHAR(4) NOT NULL,
  `term` VARCHAR(5) NOT NULL,
  `assessor_name` VARCHAR(100) NOT NULL,
  `group_type` ENUM('ประถม', 'มัธยม') NOT NULL DEFAULT 'ประถม',
  `good_score` INT NOT NULL DEFAULT 0,
  `smart_score` INT NOT NULL DEFAULT 0,
  `happy_score` INT NOT NULL DEFAULT 0,
  `total_score` INT NOT NULL DEFAULT 0,
  `interpretation` VARCHAR(50) NOT NULL DEFAULT 'ปกติ',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`student_id`) REFERENCES `students` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table: student_cases
-- -----------------------------------------------------
DROP TABLE IF EXISTS `student_cases`;
CREATE TABLE `student_cases` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(50) NOT NULL,
  `issue_type` ENUM('การเรียน', 'พฤติกรรม', 'เศรษฐกิจ/ครอบครัว', 'สุขภาพ', 'ความรุนแรง/สารเสพติด') NOT NULL,
  `severity` ENUM('เฝ้าระวัง', 'ส่งต่อภายใน', 'ส่งต่อภายนอก') NOT NULL,
  `status` ENUM('เปิดเคส', 'กำลังติดตาม', 'แก้ไขสำเร็จ', 'ปิดเคส') NOT NULL DEFAULT 'เปิดเคส',
  `details` TEXT,
  `action_plan` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`student_id`) REFERENCES `students` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
