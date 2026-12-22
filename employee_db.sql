-- RP Musanze College - Employee Management System
-- SQL Export for MySQL (employee_db)

CREATE DATABASE IF NOT EXISTS `employee_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `employee_db`;

DROP TABLE IF EXISTS `employees`;

CREATE TABLE `employees` (
  `employeeCode` VARCHAR(20) NOT NULL,
  `firstName` VARCHAR(100) NOT NULL,
  `lastName` VARCHAR(100) NOT NULL,
  `gender` ENUM('Male', 'Female') NOT NULL,
  `dateOfBirth` DATE NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `department` VARCHAR(100) NOT NULL,
  `position` VARCHAR(100) NOT NULL,
  `salary` DECIMAL(12, 2) NOT NULL,
  `hiredDate` DATE NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  PRIMARY KEY (`employeeCode`),
  UNIQUE KEY `unique_email` (`email`),
  UNIQUE KEY `unique_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5 sample employee records
INSERT INTO `employees`
  (`employeeCode`, `firstName`, `lastName`, `gender`, `dateOfBirth`, `email`, `phone`, `department`, `position`, `salary`, `hiredDate`, `address`)
VALUES
  ('E001', 'John', 'Mugabo', 'Male', '1988-04-12', 'john.mugabo@rp.ac.rw', '0788123456', 'IT', 'Lecturer', 850000.00, '2019-09-01', 'Musanze, Rwanda'),
  ('E002', 'Marie', 'Uwimana', 'Female', '1992-08-23', 'marie.uwimana@rp.ac.rw', '0788234567', 'ICT', 'Assistant Lecturer', 650000.00, '2021-01-15', 'Muhoza, Musanze'),
  ('E003', 'Eric', 'Niyonzima', 'Male', '1985-11-05', 'eric.niyonzima@rp.ac.rw', '0788345678', 'Civil Engineering', 'Senior Lecturer', 950000.00, '2017-03-10', 'Cyuve, Musanze'),
  ('E004', 'Grace', 'Mukamana', 'Female', '1990-02-18', 'grace.mukamana@rp.ac.rw', '0788456789', 'Finance', 'Accountant', 720000.00, '2020-06-01', 'Busogo, Musanze'),
  ('E005', 'Patrick', 'Habimana', 'Male', '1994-07-30', 'patrick.habimana@rp.ac.rw', '0788567890', 'Electrical Engineering', 'Lab Technician', 580000.00, '2022-02-20', 'Kigombe, Musanze');
