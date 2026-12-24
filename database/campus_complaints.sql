-- Campus Complaint and Maintenance Management System
-- Database for XAMPP (MySQL / MariaDB). 4 tables, sample data included.
--
-- How to import: open http://localhost/phpmyadmin, choose "Import",
-- select this file and press "Import" (or "Go").
-- WARNING: importing again deletes the existing complaints.

CREATE DATABASE IF NOT EXISTS `campus_complaints`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `campus_complaints`;

DROP TABLE IF EXISTS status_history;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

-- 1. Everybody who can log in. login_id is the registration number for a
--    student and a user name for the administrator.
CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name     VARCHAR(100) NOT NULL,
  login_id      VARCHAR(30)  NOT NULL,
  email         VARCHAR(120) NOT NULL,
  department    VARCHAR(60)  NOT NULL,
  password_hash CHAR(60)     NOT NULL,
  role          ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_login (login_id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- 2. The kinds of facility a complaint can be about.
CREATE TABLE categories (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(50)  NOT NULL,
  description VARCHAR(150) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB;

-- 3. One row for each complaint. "status" holds the current status.
CREATE TABLE complaints (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED  NOT NULL,
  category_id INT UNSIGNED  NOT NULL,
  title       VARCHAR(120)  NOT NULL,
  location    VARCHAR(120)  NOT NULL,
  description VARCHAR(1000) NOT NULL,
  priority    ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  status      ENUM('Pending', 'In Progress', 'Resolved', 'Rejected') NOT NULL DEFAULT 'Pending',
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_complaints_status (status),
  KEY idx_complaints_created (created_at),
  CONSTRAINT fk_complaints_user     FOREIGN KEY (user_id)     REFERENCES users (id),
  CONSTRAINT fk_complaints_category FOREIGN KEY (category_id) REFERENCES categories (id)
) ENGINE=InnoDB;

-- 4. Every status a complaint has had, who set it and why.
CREATE TABLE status_history (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  complaint_id INT UNSIGNED NOT NULL,
  status       ENUM('Pending', 'In Progress', 'Resolved', 'Rejected') NOT NULL,
  remark       VARCHAR(500) NULL,
  changed_by   INT UNSIGNED NOT NULL,
  changed_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_history_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE CASCADE,
  CONSTRAINT fk_history_user      FOREIGN KEY (changed_by)   REFERENCES users (id)
) ENGINE=InnoDB;

INSERT INTO categories (id, name, description) VALUES
  (1, 'Classrooms',    'Projectors, boards, doors, windows and lighting in lecture rooms'),
  (2, 'Laboratories',  'Computers, instruments and software in the labs'),
  (3, 'Furniture',     'Broken chairs, desks, tables and cupboards'),
  (4, 'Electricity',   'Power failure, sockets, fans, lights and air conditioners'),
  (5, 'Internet',      'Wi-Fi signal, slow speed and wired network points'),
  (6, 'Other',         'Water coolers, washrooms, cleanliness and anything else');

-- Sample accounts. The people are invented.
--   Administrator: admin / Admin@123
--   Students:      FA23-BSE-901, FA23-BCS-902, SP24-BBA-903 / Student@123
INSERT INTO users (id, full_name, login_id, email, department, password_hash, role) VALUES
  (1, 'Maintenance Office', 'admin',        'admin@example.com',    'Administration',      '$2a$10$HVwENQt2Qfeak4mRslI79.7lSoU7qWiYbzOTtJEynpDdWnn/NRMdu', 'admin'),
  (2, 'Sample Student One', 'FA23-BSE-901', 'student1@example.com', 'Computer Science',    '$2a$10$Lbu2vSC8gUrRAtQh4S65WevvhpuRiBioTkk1BfekUGbH9JHuJXebm', 'student'),
  (3, 'Sample Student Two', 'FA23-BCS-902', 'student2@example.com', 'Computer Science',    '$2a$10$Lbu2vSC8gUrRAtQh4S65WevvhpuRiBioTkk1BfekUGbH9JHuJXebm', 'student'),
  (4, 'Sample Student Three', 'SP24-BBA-903', 'student3@example.com', 'Management Sciences', '$2a$10$Lbu2vSC8gUrRAtQh4S65WevvhpuRiBioTkk1BfekUGbH9JHuJXebm', 'student');

-- Sample complaints. Dates are counted back from the moment of import.
INSERT INTO complaints
  (id, user_id, category_id, title, location, description, priority, status, created_at, updated_at) VALUES
  (1, 2, 1, 'Projector shows a pink tint', 'CS Block, Room 12',
   'Everything on the projector looks pink, so diagrams and code colours are hard to read from the back rows.',
   'Medium', 'Resolved', NOW() - INTERVAL 310 HOUR, NOW() - INTERVAL 262 HOUR),
  (2, 3, 2, 'Six PCs do not start in Lab 3', 'CS Block, Lab 3',
   'PC numbers 7 to 12 in the second row have no power. Students are sharing systems during the database lab.',
   'High', 'Resolved', NOW() - INTERVAL 250 HOUR, NOW() - INTERVAL 220 HOUR),
  (3, 4, 3, 'Broken chairs in the seminar room', 'Management Block, Seminar Room',
   'Four chairs have loose seats. One student nearly fell during yesterday''s presentation.',
   'High', 'Resolved', NOW() - INTERVAL 214 HOUR, NOW() - INTERVAL 118 HOUR),
  (4, 2, 5, 'Wi-Fi keeps disconnecting in the library', 'Library, first floor',
   'The connection drops every few minutes near the study tables, but it is stable on the ground floor.',
   'High', 'In Progress', NOW() - INTERVAL 165 HOUR, NOW() - INTERVAL 140 HOUR),
  (5, 3, 4, 'Ceiling fan makes a loud noise', 'CS Block, Room 5',
   'The fan above the third row shakes and makes a clicking sound when it runs at full speed.',
   'Medium', 'In Progress', NOW() - INTERVAL 122 HOUR, NOW() - INTERVAL 98 HOUR),
  (6, 4, 6, 'Water cooler is not cooling', 'Cafeteria, near the entrance',
   'The cooler gives warm water since Monday. The indicator light on the front is also off.',
   'Medium', 'Pending', NOW() - INTERVAL 96 HOUR, NOW() - INTERVAL 96 HOUR),
  (7, 2, 4, 'Request for a socket at every desk', 'CS Block, Lab 1',
   'Please add a charging socket at each desk so that students can use their own laptops in the lab.',
   'Low', 'Rejected', NOW() - INTERVAL 90 HOUR, NOW() - INTERVAL 66 HOUR),
  (8, 3, 1, 'Whiteboard surface is damaged', 'CS Block, Room 9',
   'Marker ink no longer wipes off the left half of the board, and old writing stays visible.',
   'Low', 'Pending', NOW() - INTERVAL 47 HOUR, NOW() - INTERVAL 47 HOUR),
  (9, 2, 3, 'Desk drawer is jammed', 'CS Block, Lab 2, desk 14',
   'The drawer under desk 14 does not open and the keyboard tray above it cannot slide out.',
   'Low', 'Pending', NOW() - INTERVAL 26 HOUR, NOW() - INTERVAL 26 HOUR),
  (10, 4, 5, 'Wired network point is dead', 'Management Block, Room 3',
   'The network socket beside the teacher''s table has no connection, so online material cannot be shown.',
   'High', 'Pending', NOW() - INTERVAL 5 HOUR, NOW() - INTERVAL 5 HOUR);

INSERT INTO status_history (complaint_id, status, remark, changed_by, changed_at) VALUES
  (1, 'Pending', 'Complaint submitted.', 2, NOW() - INTERVAL 310 HOUR),
  (1, 'In Progress', 'Technician will check the VGA cable.', 1, NOW() - INTERVAL 290 HOUR),
  (1, 'Resolved', 'Cable replaced and tested.', 1, NOW() - INTERVAL 262 HOUR),
  (2, 'Pending', 'Complaint submitted.', 3, NOW() - INTERVAL 250 HOUR),
  (2, 'In Progress', 'Power strip of the second row is being changed.', 1, NOW() - INTERVAL 244 HOUR),
  (2, 'Resolved', 'New power strip fitted. All six PCs are working.', 1, NOW() - INTERVAL 220 HOUR),
  (3, 'Pending', 'Complaint submitted.', 4, NOW() - INTERVAL 214 HOUR),
  (3, 'In Progress', 'Carpenter has collected the chairs.', 1, NOW() - INTERVAL 190 HOUR),
  (3, 'Resolved', 'Chairs repaired and returned.', 1, NOW() - INTERVAL 118 HOUR),
  (4, 'Pending', 'Complaint submitted.', 2, NOW() - INTERVAL 165 HOUR),
  (4, 'In Progress', 'Network team is checking the first-floor access point.', 1, NOW() - INTERVAL 140 HOUR),
  (5, 'Pending', 'Complaint submitted.', 3, NOW() - INTERVAL 122 HOUR),
  (5, 'In Progress', 'Electrician visit planned.', 1, NOW() - INTERVAL 98 HOUR),
  (6, 'Pending', 'Complaint submitted.', 4, NOW() - INTERVAL 96 HOUR),
  (7, 'Pending', 'Complaint submitted.', 2, NOW() - INTERVAL 90 HOUR),
  (7, 'Rejected', 'New wiring is not a repair. Please send this request to the department office.', 1, NOW() - INTERVAL 66 HOUR),
  (8, 'Pending', 'Complaint submitted.', 3, NOW() - INTERVAL 47 HOUR),
  (9, 'Pending', 'Complaint submitted.', 2, NOW() - INTERVAL 26 HOUR),
  (10, 'Pending', 'Complaint submitted.', 4, NOW() - INTERVAL 5 HOUR);
