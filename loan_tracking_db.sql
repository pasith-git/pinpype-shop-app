/*!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.8-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: loan_tracking_db
-- ------------------------------------------------------
-- Server version	10.11.8-MariaDB-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `currencies`
--

DROP TABLE IF EXISTS `currencies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `currencies` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `code` varchar(3) NOT NULL,
  `name` varchar(70) NOT NULL,
  `symbol` varchar(10) NOT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `symbol` (`symbol`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `currencies`
--

LOCK TABLES `currencies` WRITE;
/*!40000 ALTER TABLE `currencies` DISABLE KEYS */;
INSERT INTO `currencies` VALUES
(1,'LAK','Lao Kip','₭',0,'2024-10-12 15:20:56','2024-10-12 15:26:31'),
(2,'THB','Thai Baht','฿',0,'2024-10-12 15:22:25','2024-10-12 15:22:25'),
(3,'USD','US Dollar','$',0,'2024-10-12 15:22:25','2024-10-12 15:22:25');
/*!40000 ALTER TABLE `currencies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_approvals`
--

DROP TABLE IF EXISTS `loan_approvals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `loan_approvals` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `approve_completed_date` datetime DEFAULT NULL,
  `comment` varchar(255) DEFAULT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `status` enum('APPROVED','PENDING','REJECTED') NOT NULL,
  `loan_id` bigint(20) NOT NULL,
  `loan_progress_type_id` bigint(20) NOT NULL,
  `approved_by_id` bigint(20) DEFAULT NULL,
  `sent_by_id` bigint(20) DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `original_file_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `loan_progress_type_id` (`loan_progress_type_id`,`loan_id`),
  UNIQUE KEY `file_path` (`file_path`),
  KEY `loan_id` (`loan_id`),
  KEY `approved_by_id` (`approved_by_id`),
  KEY `sent_by_id` (`sent_by_id`),
  CONSTRAINT `loan_approvals_ibfk_1` FOREIGN KEY (`loan_id`) REFERENCES `loans` (`id`),
  CONSTRAINT `loan_approvals_ibfk_2` FOREIGN KEY (`loan_progress_type_id`) REFERENCES `loan_progress_types` (`id`),
  CONSTRAINT `loan_approvals_ibfk_3` FOREIGN KEY (`approved_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `loan_approvals_ibfk_4` FOREIGN KEY (`sent_by_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_approvals`
--

LOCK TABLES `loan_approvals` WRITE;
/*!40000 ALTER TABLE `loan_approvals` DISABLE KEYS */;
INSERT INTO `loan_approvals` VALUES
(4,'2024-11-30 09:39:00','Approved by Pth',NULL,'APPROVED',4,1,1,1,0,'2024-11-30 09:22:03','2024-11-30 09:39:19',NULL),
(5,'2024-11-30 09:52:00','Approved by Pth',NULL,'APPROVED',4,2,1,1,0,'2024-11-30 09:39:19','2024-11-30 09:52:56',NULL),
(6,NULL,'Approved by Pth',NULL,'REJECTED',4,3,1,1,0,'2024-11-30 09:52:56','2024-11-30 10:17:01',NULL),
(9,NULL,NULL,NULL,'PENDING',6,1,1,1,0,'2024-11-30 20:05:01','2024-11-30 20:05:01',NULL);
/*!40000 ALTER TABLE `loan_approvals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_considerations`
--

DROP TABLE IF EXISTS `loan_considerations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `loan_considerations` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `comment` varchar(255) DEFAULT NULL,
  `status` varchar(255) NOT NULL,
  `operated_id` bigint(20) DEFAULT NULL,
  `loan_approval_id` bigint(20) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `operated_by_id` (`operated_id`,`loan_approval_id`),
  KEY `loan_approval_id` (`loan_approval_id`),
  CONSTRAINT `loan_considerations_ibfk_1` FOREIGN KEY (`operated_id`) REFERENCES `users` (`id`),
  CONSTRAINT `loan_considerations_ibfk_2` FOREIGN KEY (`loan_approval_id`) REFERENCES `loan_approvals` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_considerations`
--

LOCK TABLES `loan_considerations` WRITE;
/*!40000 ALTER TABLE `loan_considerations` DISABLE KEYS */;
INSERT INTO `loan_considerations` VALUES
(1,'Approved by Pth','REJECTED',1,6,'2024-11-30 10:17:01','2024-11-30 10:17:01');
/*!40000 ALTER TABLE `loan_considerations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_departments`
--

DROP TABLE IF EXISTS `loan_departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `loan_departments` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(70) NOT NULL,
  `code` varchar(10) NOT NULL,
  `description` text DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_departments`
--

LOCK TABLES `loan_departments` WRITE;
/*!40000 ALTER TABLE `loan_departments` DISABLE KEYS */;
INSERT INTO `loan_departments` VALUES
(3,'HQV sme','010','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(4,'HQV CL','010','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(5,'KMN','020','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(6,'SVN','030','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(7,'CPS','040','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(8,'LPB','050','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(9,'OBX','060','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(10,'LNT','070','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(11,'ATP','080','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(12,'VTC','090','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(13,'BOK','110','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(14,'XYB','120','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(15,'XKH','130','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(16,'VVB','140','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(17,'BLX','150','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(18,'DDB','160','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(19,'HPN','170','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(20,'PSL','180','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(21,'SKB','190','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(22,'SLV','200','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(23,'SST','220','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(24,'HQV CADD','010','',0,'2024-10-12 16:13:22','2024-10-12 16:13:22'),
(25,'PHB','019','',0,'2024-10-12 16:15:36','2024-10-12 16:15:36');
/*!40000 ALTER TABLE `loan_departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_progress_type_roles`
--

DROP TABLE IF EXISTS `loan_progress_type_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `loan_progress_type_roles` (
  `loan_progress_type_id` bigint(20) NOT NULL,
  `role_id` bigint(20) NOT NULL,
  PRIMARY KEY (`loan_progress_type_id`,`role_id`),
  KEY `role_id` (`role_id`),
  CONSTRAINT `loan_progress_type_roles_ibfk_1` FOREIGN KEY (`loan_progress_type_id`) REFERENCES `loan_progress_types` (`id`) ON DELETE CASCADE,
  CONSTRAINT `loan_progress_type_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_progress_type_roles`
--

LOCK TABLES `loan_progress_type_roles` WRITE;
/*!40000 ALTER TABLE `loan_progress_type_roles` DISABLE KEYS */;
INSERT INTO `loan_progress_type_roles` VALUES
(1,3),
(2,3),
(3,3),
(4,3),
(5,3),
(6,3),
(7,3);
/*!40000 ALTER TABLE `loan_progress_type_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_progress_types`
--

DROP TABLE IF EXISTS `loan_progress_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `loan_progress_types` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(70) NOT NULL,
  `order_number` int(11) NOT NULL,
  `description` text DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `is_result` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `order_number` (`order_number`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_progress_types`
--

LOCK TABLES `loan_progress_types` WRITE;
/*!40000 ALTER TABLE `loan_progress_types` DISABLE KEYS */;
INSERT INTO `loan_progress_types` VALUES
(1,'ກຳລັງທົບທວນ',0,'',0,'2024-10-13 05:07:16','2024-10-13 05:07:16',0),
(2,'ກຳລັງຂໍຄຳເຫັນ ຂັ້ນຂະແໝງ-ພະແນກ',1,'',0,'2024-10-13 05:07:16','2024-11-04 15:03:51',0),
(3,'ກຳລັງຂໍຄຳເຫັນ ຂັ້ນອຳນວຍການ',2,'',0,'2024-10-13 05:07:16','2024-11-04 15:03:56',0),
(4,'ກຳລັງຮ່າງແຈ້ງຕອບ/CCM',3,'',0,'2024-10-13 05:07:16','2024-11-04 15:04:00',0),
(5,'ລໍຖ້າເຊັນແຈ້ງຕອບ',4,'',0,'2024-10-13 05:07:16','2024-11-04 15:04:05',0),
(6,'ແຈ້ງຕອບສຳເລັດ ແລະ ຍັງບໍ່ໄດ້ສະແກນເອກະສານ',5,'',0,'2024-10-13 05:07:16','2024-11-04 15:04:10',0),
(7,'ແຈ້ງຕອບສຳເລັດ ແລະ ສະແກນເອກະສານສຳເລັດ',6,'',0,'2024-10-13 05:07:16','2024-11-04 15:04:16',0),
(8,'ປະຕິເສດ',7,'',0,'2024-10-13 05:07:16','2024-11-04 15:04:28',1),
(9,'ເອົາຂໍ້ມູນຄືນ',8,'',0,'2024-10-13 05:07:16','2024-11-04 15:04:45',1),
(10,'ສຳເລັດທຸກຂັ້ນຕອບ',9,'',0,'2024-10-13 05:07:16','2024-11-04 15:06:44',1);
/*!40000 ALTER TABLE `loan_progress_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_types`
--

DROP TABLE IF EXISTS `loan_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `loan_types` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(70) NOT NULL,
  `description` text DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_types`
--

LOCK TABLES `loan_types` WRITE;
/*!40000 ALTER TABLE `loan_types` DISABLE KEYS */;
INSERT INTO `loan_types` VALUES
(4,'RV','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(5,'FL','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(6,'RV ທົບທວນຊ້ວງ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(7,'ລາຍງານ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(8,'ປັບປຸງໂຄງສ້າງ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(9,'HL','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(10,'ໝັງສືສະໜັບສະໝູນທຶນ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(11,'ຖອນຫຼັກຊັບຄ້ຳປະກັນ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(12,'ໃບສະເໜີ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(13,'ລາຍງານຄືນ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(14,'ເງິນຝາກຄ້ຳ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(15,'ໜັງສືຄ້ຳປະກັນ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(16,'VISA ບ່ໍມີຫຼັກຊັບຄ້ຳປະກັນ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(17,'ໃບຢັ້ງຢືນໜີ້','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(18,'ປ່ຽນຫັຼກຊັບຄ້ຳປະກັນ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(19,'ເງິນກູ້ລ່ວງໜ້າ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(20,'ເພີ່ມເງິນກູ້ໃສ່ບ້ວງເກົ່າ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(21,'FL CDB','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(22,'FL SME BOL','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(23,'ພັນທະບັດ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(24,'ລາຍງານຄວາມສ່ຽງສູງ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(25,'ທົນທວນປະຈຳປີ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(26,'ຂໍອ່ວາຍໜີ້ສາມແຈ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(27,'ຂໍຖອນນຳໃຊ້ເງິນກຸູ້','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(28,'ຢັ້ງຢືນໜີ້+ອ່ວາຍໜີ້','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(29,'ເງິນກູ້ SME 3%','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20'),
(30,'ດັດແກ້ສັນຍາ','',0,'2024-10-13 05:58:20','2024-10-13 05:58:20');
/*!40000 ALTER TABLE `loan_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loans`
--

DROP TABLE IF EXISTS `loans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `loans` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `all_task_completed_date` datetime DEFAULT NULL,
  `description` text DEFAULT NULL,
  `document_number` varchar(255) NOT NULL,
  `document_received_date` datetime DEFAULT NULL,
  `else_offered_by` varchar(100) DEFAULT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `loan_amount` decimal(15,2) NOT NULL,
  `loan_target` text NOT NULL,
  `los_document_number` varchar(255) NOT NULL,
  `offered_by` varchar(100) DEFAULT NULL,
  `review_completed_date` datetime DEFAULT NULL,
  `review_type` enum('PRINT','REVIEW') NOT NULL,
  `currency_id` bigint(20) NOT NULL,
  `loan_department_id` bigint(20) NOT NULL,
  `loan_type_id` bigint(20) NOT NULL,
  `reported_by_id` bigint(20) NOT NULL,
  `responsible_by_id` bigint(20) NOT NULL,
  `result_consideration` varchar(255) DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `original_file_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `document_number` (`document_number`),
  UNIQUE KEY `los_document_number` (`los_document_number`),
  UNIQUE KEY `file_path` (`file_path`),
  KEY `currency_id` (`currency_id`),
  KEY `loan_department_id` (`loan_department_id`),
  KEY `loan_type_id` (`loan_type_id`),
  KEY `reported_by_id` (`reported_by_id`),
  KEY `responsible_by_id` (`responsible_by_id`),
  KEY `result_consideration_id` (`result_consideration`),
  CONSTRAINT `loans_ibfk_1` FOREIGN KEY (`currency_id`) REFERENCES `currencies` (`id`),
  CONSTRAINT `loans_ibfk_2` FOREIGN KEY (`loan_department_id`) REFERENCES `loan_departments` (`id`),
  CONSTRAINT `loans_ibfk_4` FOREIGN KEY (`loan_type_id`) REFERENCES `loan_types` (`id`),
  CONSTRAINT `loans_ibfk_5` FOREIGN KEY (`reported_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `loans_ibfk_6` FOREIGN KEY (`responsible_by_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loans`
--

LOCK TABLES `loans` WRITE;
/*!40000 ALTER TABLE `loans` DISABLE KEYS */;
INSERT INTO `loans` VALUES
(4,NULL,'test','001',NULL,NULL,NULL,250000000.00,'test','ld-2','Pasith',NULL,'REVIEW',1,3,4,1,1,'REJECTED',0,'2024-11-23 08:00:07','2024-11-30 10:17:01',NULL),
(6,NULL,'test','002',NULL,NULL,NULL,25000000.00,'test','ld-3','Pasith',NULL,'REVIEW',1,3,4,1,1,NULL,0,'2024-11-30 18:13:49','2024-11-30 18:13:49',NULL);
/*!40000 ALTER TABLE `loans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menus`
--

DROP TABLE IF EXISTS `menus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `menus` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `icon` varchar(255) DEFAULT NULL,
  `order_number` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `url` varchar(255) DEFAULT NULL,
  `parent_id` bigint(20) DEFAULT NULL,
  `role_id` bigint(20) DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `icon` (`icon`),
  UNIQUE KEY `url` (`url`),
  KEY `parent_id` (`parent_id`),
  KEY `role_id` (`role_id`),
  CONSTRAINT `menus_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `menus` (`id`) ON DELETE SET NULL,
  CONSTRAINT `menus_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menus`
--

LOCK TABLES `menus` WRITE;
/*!40000 ALTER TABLE `menus` DISABLE KEYS */;
INSERT INTO `menus` VALUES
(7,'ph:sidebar-fill',0,'menus','/management/menus',20,1,0,'2024-10-15 02:57:53','2024-10-30 12:13:57'),
(8,'mingcute:department-line',0,'loan departments','/management/loan-departments',18,NULL,0,'2024-10-15 03:03:02','2024-10-21 03:34:16'),
(9,'ph:currency-dollar-fill',0,'currencies','/management/currencies',20,1,0,'2024-10-15 03:04:53','2024-10-21 03:44:10'),
(10,'ri:progress-6-fill',0,'loan progress types','/management/loan-progress-types',18,NULL,0,'2024-10-15 03:06:23','2024-10-21 03:34:16'),
(11,'iconoir:privacy-policy',0,'loan types','/management/loan-types',18,3,0,'2024-10-15 03:08:32','2024-10-21 03:34:16'),
(12,'mingcute:user-4-fill',79,'users','/management/users',NULL,NULL,0,'2024-10-15 03:13:33','2024-11-02 12:31:34'),
(16,'solar:document-add-bold',0,'loans','/management/loans',NULL,1,0,'2024-10-18 02:24:09','2024-10-21 03:34:16'),
(18,'ion:file-tray-stacked-sharp',89,'Loan parts',NULL,NULL,NULL,0,'2024-10-21 03:34:16','2024-10-29 14:48:21'),
(20,'hugeicons:validation-approval',0,'Loan approvals','/management/loan-approvals',NULL,NULL,0,'2024-10-22 08:16:59','2024-10-22 08:17:22'),
(22,'mdi:todo-auto',0,'Approval lists','/my-tasks/approval-lists',NULL,1,0,'2024-10-23 02:00:06','2024-10-23 02:01:23'),
(24,'tabler:report-analytics',999,'Reports','/reports',NULL,NULL,0,'2024-10-23 09:37:16','2024-10-23 09:37:50'),
(25,'ic:baseline-home',999,'home','/',NULL,3,0,'2024-11-03 09:35:51','2024-11-03 09:35:51'),
(26,'fluent-mdl2:permissions',0,'Permissions','/management/permissions',NULL,1,0,'2024-11-04 14:47:28','2024-11-04 14:47:28'),
(27,'oui:app-users-roles',0,'Roles','/management/roles',NULL,3,0,'2024-11-04 14:48:25','2024-11-04 14:48:25'),
(28,'grommet-icons:group',0,'Groups','/management/groups',NULL,1,0,'2024-11-04 14:49:12','2024-11-04 14:49:12'),
(29,'material-symbols:overview',0,'loan (overview)','/loan-overview',NULL,NULL,0,'2024-12-02 09:20:04','2024-12-02 09:22:44');
/*!40000 ALTER TABLE `menus` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `roles` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES
(1,'superadmin',NULL,0,'2024-11-16 19:01:41','2024-11-16 19:01:41'),
(3,'committee','true',1,'2024-11-16 19:04:06','2024-11-17 07:01:57'),
(4,'non-committee',NULL,0,'2024-11-16 19:04:13','2024-11-16 19:04:13'),
(6,'creator',NULL,0,'2024-11-28 15:08:53','2024-11-28 15:08:53');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sessions` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `auth_token` varchar(255) NOT NULL,
  `auth_token_expiry` datetime NOT NULL,
  `refresh_token` varchar(255) NOT NULL,
  `refresh_token_expiry` datetime NOT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `user_agent` varchar(255) NOT NULL,
  `ip_address` varchar(70) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_token` (`auth_token`),
  UNIQUE KEY `refresh_token` (`refresh_token`),
  UNIQUE KEY `ip_address` (`ip_address`,`user_agent`,`user_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES
(2,'Pinpype_0nxG3FuQqZEcejYeNUhTXrI53d_FwqWy9KUoGRM-an0','2024-12-03 10:39:00','Pinpype_yLICUnn97uXtUlKkIDEbsxriR9dDEzFQ_y07JAEOFi8','2025-01-01 10:39:00',0,'PostmanRuntime/7.42.0','0:0:0:0:0:0:0:1',1,'2024-11-17 15:02:05','2024-12-02 10:39:30'),
(4,'Pinpype_d9vHJzKXx6eHxeqQIroycwVrTjSgyDcQd_kIKqrds7g','2024-11-24 09:15:00','Pinpype_fWuHgbMH40sti8udgAS-b8QQwCDanJGyXyUILZagqcg','2024-12-23 09:15:00',0,'PostmanRuntime/7.42.0','0:0:0:0:0:0:0:1',3,'2024-11-19 15:44:05','2024-11-23 09:15:37'),
(5,'Pinpype_VmEl1k3zg_uUBFZgyGqLb24lLOJ6W7_mS_DKkxuYJHU','2024-12-03 09:14:00','Pinpype_GEfSJ4Sl5zyyMcjtjH6Yk5VVUVshoezf2qgUKQjxN9Y','2025-01-01 09:14:00',0,'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0','127.0.0.1',1,'2024-12-02 09:14:13','2024-12-02 09:14:13');
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_roles`
--

DROP TABLE IF EXISTS `user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_roles` (
  `user_id` bigint(20) NOT NULL,
  `role_id` bigint(20) NOT NULL,
  PRIMARY KEY (`user_id`,`role_id`),
  KEY `role_id` (`role_id`),
  CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_roles`
--

LOCK TABLES `user_roles` WRITE;
/*!40000 ALTER TABLE `user_roles` DISABLE KEYS */;
INSERT INTO `user_roles` VALUES
(1,1),
(1,6);
/*!40000 ALTER TABLE `user_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `eid` varchar(255) DEFAULT NULL,
  `username` varchar(70) NOT NULL,
  `fullname` varchar(70) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 0,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `last_login` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `profile_image_path` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `eid` (`eid`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `profile_image_path_unique` (`profile_image_path`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES
(1,NULL,'pth',NULL,'pvongnorkeo@gmail.com','$argon2id$v=19$m=8,t=2,p=4$nDSczAKWkCzM3iEsvd1rrQ$Rn1TbZR1JoNILTxjpiLsffoPWbWT+JACmKCWmvR9AYU',1,0,'2024-12-02 10:39:00','2024-11-16 16:16:14','2024-12-02 10:39:30',NULL),
(3,'02541','02541','ທ.  ປະສິດ ວົງໜໍ່ແກ້ວ',NULL,'$argon2id$v=19$m=8,t=2,p=4$j76xFU4yFQfksR2yX7ciZg$Aht4kPSKJMNbbe8t2dsgIT+E/UrS7G7hCo7orFyHCRM',1,0,'2024-11-23 09:15:00','2024-11-19 15:44:05','2024-11-23 09:15:37',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'loan_tracking_db'
--
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_currency` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_currency`(
    IN p_code VARCHAR(3),
    IN p_name VARCHAR(70),
    IN p_symbol VARCHAR(10),
    IN p_is_deleted TEXT,
    out new_currency_id bigint
    
)
BEGIN

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    	INSERT INTO currencies (code, name, symbol, is_deleted, created_at, updated_at)
    	VALUES (p_code, p_name, p_symbol, p_is_deleted, NOW(), NOW());
   
       SET new_currency_id = LAST_INSERT_ID();  

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_loan` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_loan`(
    IN p_all_task_completed_date DATETIME,
    IN p_document_number VARCHAR(255),
    IN p_document_received_date DATETIME,
    IN p_else_offered_by VARCHAR(100),
    IN p_file_path VARCHAR(255),
    IN p_loan_amount DECIMAL(15,2),
    IN p_loan_target TEXT,
    IN p_offered_by VARCHAR(100),
    IN p_los_document_number VARCHAR(255),
    IN p_review_completed_date DATETIME,
    IN p_review_type ENUM('PRINT', 'REVIEW'),
    IN p_currency_id BIGINT,
    IN p_loan_department_id BIGINT,
    IN p_loan_type_id BIGINT,
    IN p_reported_by_id BIGINT,
    IN p_responsible_by_id BIGINT,
    IN p_result_consideration VARCHAR(255),
    IN p_description TEXT,
    IN p_is_deleted TINYINT(1),
    IN p_original_file_name VARCHAR(255),
    out new_loan_id bigint
    
)
BEGIN

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    	INSERT INTO loans (all_task_completed_date, description, document_number, document_received_date, else_offered_by, file_path, loan_amount, loan_target, offered_by, los_document_number, review_completed_date, review_type, currency_id, loan_department_id,
    	loan_type_id, reported_by_id, responsible_by_id, result_consideration, is_deleted, original_file_name, created_at, updated_at)
    	VALUES (p_all_task_completed_date, p_description, p_document_number, p_document_received_date, p_else_offered_by, p_file_path, p_loan_amount, p_loan_target, p_offered_by, p_los_document_number, p_review_completed_date, p_review_type, p_currency_id, p_loan_department_id,
    p_loan_type_id, p_reported_by_id, p_responsible_by_id, p_result_consideration, p_is_deleted, p_original_file_name, NOW(), NOW());
   
       SET new_loan_id = LAST_INSERT_ID();  

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_loan_approval` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_loan_approval`(
    IN p_approve_completed_date DATETIME,
    In p_comment VARCHAR(255),
    IN p_file_path VARCHAR(255),
    IN p_status ENUM('APPROVED', 'PENDING', 'REJECTED'),
    IN p_loan_id BIGINT,
    IN p_loan_progress_type_id BIGINT,
    IN p_approved_by_id BIGINT,
    IN p_sent_by_id BIGINT,
    IN p_is_deleted TINYINT(1),
    IN p_original_file_name VARCHAR(255),
    out new_loan_approval_id bigint
    
)
BEGIN

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    	INSERT INTO loan_approvals (approve_completed_date, comment, file_path, status, loan_id, loan_progress_type_id, approved_by_id,
    	sent_by_id, is_deleted, original_file_name, created_at, updated_at)
    	VALUES (p_approve_completed_date, p_comment, p_file_path, p_status, p_loan_id, p_loan_progress_type_id, p_approved_by_id,
    p_sent_by_id, p_is_deleted, p_original_file_name, NOW(), NOW());
   
       SET new_loan_approval_id = LAST_INSERT_ID();  

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_loan_consideration` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_loan_consideration`(
    IN p_comment VARCHAR(255),
    IN p_status VARCHAR(255),
    IN p_operated_id BIGINT,
    IN p_loan_approval_id BIGINT,
    out new_loan_consideration_id bigint
    
)
BEGIN

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    	INSERT INTO loan_considerations (comment, status, operated_id, loan_approval_id, created_at, updated_at)
    	VALUES (p_comment, p_status, p_operated_id, p_loan_approval_id, NOW(), NOW());
   
       SET new_loan_consideration_id = LAST_INSERT_ID();  

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_loan_department` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_loan_department`(
    IN p_name VARCHAR(70),
    IN p_code VARCHAR(10),
    IN p_description TEXT,
    IN p_is_deleted TINYINT(1),
    out new_loan_department_id bigint
    
)
BEGIN

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    	INSERT INTO loan_departments (name, code, description, is_deleted, created_at, updated_at)
    	VALUES (p_name, p_code, p_description, p_is_deleted, NOW(), NOW());
   
       SET new_loan_department_id = LAST_INSERT_ID();  

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_loan_progress_type` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_loan_progress_type`(
    IN p_name VARCHAR(70),
    In p_order_number INT,
    IN p_description TEXT,
    IN p_is_deleted TINYINT(1),
    IN p_is_result TINYINT(1),
    IN p_role_ids VARCHAR(255),
    out new_loan_progress_type_id bigint
    
)
BEGIN
	
	DECLARE role_id bigint default NULL;
    DECLARE role_exists INT DEFAULT 0;
    DECLARE role_id_x INT DEFAULT 1;
    DECLARE role_id_exists INT DEFAULT 0;

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    	INSERT INTO loan_progress_types (name, order_number, description, is_deleted, is_result, created_at, updated_at)
    	VALUES (p_name, p_order_number, p_description, p_is_deleted, p_is_result, NOW(), NOW());
   
       SET new_loan_progress_type_id = LAST_INSERT_ID();  
      
             IF p_role_ids IS NOT NULL THEN
       
           	SET role_id_exists = LENGTH(p_role_ids) - LENGTH(REPLACE(p_role_ids, ',', '')) + 1;
       
        	SELECT COUNT(*) INTO role_exists
        	FROM roles
        	WHERE FIND_IN_SET(id, REGEXP_REPLACE(p_role_ids, '\\s+', '')) > 0;
    
        	IF role_exists = role_id_exists THEN
            	WHILE role_id_x <= role_exists DO
                	SET role_id = TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(p_role_ids, ',', role_id_x), ',', -1));
        
                	INSERT INTO loan_progress_type_roles (loan_progress_type_id, role_id) VALUES (new_loan_progress_type_id, role_id);
        
                	SET role_id_x = role_id_x + 1;
            	END WHILE;
           ELSE
               SET error_message = CONCAT('Some of your given role_ids ', '[', REGEXP_REPLACE(p_role_ids, '\\s+', ''), ']', ' not found');
              
               SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = error_message;
           END IF;
       
       END IF;   

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_loan_type` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_loan_type`(
    IN p_name VARCHAR(70),
    IN p_description TEXT,
    IN p_is_deleted TINYINT(1),
    out new_loan_type_id bigint
    
)
BEGIN

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    	INSERT INTO loan_types (name, description, is_deleted, created_at, updated_at)
    	VALUES (p_name, p_description, p_is_deleted, NOW(), NOW());
   
       SET new_loan_type_id = LAST_INSERT_ID();  

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_menu` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_menu`(
    IN p_title VARCHAR(255),
    IN p_icon VARCHAR(255),
    IN p_url VARCHAR(255),
    IN p_order_number INT,
    IN p_parent_id bigint,
    IN p_role_id bigint,
    IN p_is_deleted TINYINT(1),
    out new_menu_id bigint

    
)
BEGIN

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    	INSERT INTO menus (title, icon, url, order_number, parent_id, role_id, is_deleted, created_at, updated_at)
    	VALUES (p_title, p_icon, p_url, p_order_number, p_parent_id, p_role_id, p_is_deleted, NOW(), NOW());
   
       SET new_menu_id = LAST_INSERT_ID();  

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_role` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_role`(
    IN p_name VARCHAR(50),
    IN p_description TEXT,
    IN p_is_deleted TINYINT(1),
    out new_role_id bigint
    
)
BEGIN

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    	INSERT INTO roles (name, description, is_deleted, created_at, updated_at)
    	VALUES (p_name, p_description, p_is_deleted, NOW(), NOW());
   
       SET new_role_id = LAST_INSERT_ID();  

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_session` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_session`(
    IN p_auth_token VARCHAR(255),
    IN p_auth_token_expiry DATETIME,
    IN p_refresh_token VARCHAR(255),
    IN p_refresh_token_expiry DATETIME,
    IN p_user_agent VARCHAR(255),
    IN p_ip_address VARCHAR(255),
    IN p_user_id BIGINT,
    IN p_is_deleted TINYINT(1),
    out new_session_id bigint
    
)
BEGIN

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    	INSERT INTO sessions (auth_token, auth_token_expiry, refresh_token, refresh_token_expiry, user_agent, ip_address, user_id, is_deleted, created_at, updated_at)
    	VALUES (p_auth_token, p_auth_token_expiry, p_refresh_token, p_refresh_token_expiry, p_user_agent, p_ip_address, p_user_id, p_is_deleted, NOW(), NOW());
   
       SET new_session_id = LAST_INSERT_ID();  

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_the_next_step_from_current_approved_loan_approval` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_the_next_step_from_current_approved_loan_approval`(
IN p_approved_id BIGINT,
IN p_approved_loan_approval_id BIGINT,
OUT new_loan_approval_id BIGINT
)
BEGIN
	
	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   	DECLARE is_result TINYINT(1) default NULL;
   	DECLARE active_loan_id BIGINT default NULL;
   	DECLARE current_loan_progress_type_id BIGINT default NULL;
   	DECLARE next_loan_progress_type_id BIGINT default NULL;
   
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
	END;
   		
	 SELECT lpt.is_result, lpt.id, la.loan_id INTO is_result, current_loan_progress_type_id, active_loan_id FROM loan_approvals la
	LEFT JOIN loan_progress_types lpt ON lpt.id = la.loan_progress_type_id WHERE la.id = p_approved_loan_approval_id;

	
	IF is_result IS NOT NULL THEN
	
		SELECT lpt.id INTO next_loan_progress_type_id FROM loan_progress_types lpt WHERE lpt.order_number
	> (
		SELECT order_number FROM loan_progress_types lpt WHERE lpt.id = current_loan_progress_type_id
	) AND lpt.is_result IS NOT TRUE ORDER BY order_number ASC LIMIT 1;

	IF next_loan_progress_type_id IS NOT NULL THEN
		INSERT INTO loan_approvals (approve_completed_date, comment, file_path, status, loan_id, loan_progress_type_id,
approved_by_id, sent_by_id, is_deleted, created_at, updated_at)
    	VALUES (NULL, NULL, p_file_path, "PENDING", active_loan_id, next_loan_progress_type_id,
    p_approved_id, NULL, 0, NOW(), NOW());
   	SET new_loan_approval_id = LAST_INSERT_ID();  
   	ELSE
   		SET error_message = 'The next loan progress type not found';
              
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = error_message;
	END IF;

	ELSE
		SET error_message = 'Loan approval not found';
              
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = error_message;
	
	END IF;
	
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `create_user` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `create_user`(
    IN p_eid VARCHAR(255),
    IN p_fullname VARCHAR(70),
    IN p_username VARCHAR(70),
    IN p_email VARCHAR(255),
    IN p_password VARCHAR(255),
    IN p_is_active TINYINT(1),
    IN p_is_deleted TINYINT(1),
    IN p_role_ids VARCHAR(255),
    IN p_profile_image_path VARCHAR(255),
    IN p_last_login DATETIME,
    out new_user_id bigint
    
)
BEGIN
    DECLARE role_id bigint default NULL;
    DECLARE role_exists INT DEFAULT 0;
    DECLARE role_id_x INT DEFAULT 1;
    DECLARE role_id_exists INT DEFAULT 0;

   	DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	rollback;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

    START TRANSACTION;

    	INSERT INTO users (eid, fullname, profile_image_path, last_login, username, email, password, is_active, is_deleted, created_at, updated_at)
    	VALUES (p_eid, p_fullname, p_profile_image_path, p_last_login, p_username, p_email, p_password, p_is_active, p_is_deleted, NOW(), NOW());
   
       SET new_user_id = LAST_INSERT_ID();
   
       IF p_role_ids IS NOT NULL THEN
       
           	SET role_id_exists = LENGTH(p_role_ids) - LENGTH(REPLACE(p_role_ids, ',', '')) + 1;
       
        	SELECT COUNT(*) INTO role_exists
        	FROM roles
        	WHERE FIND_IN_SET(id, REGEXP_REPLACE(p_role_ids, '\\s+', '')) > 0;
    
        	IF role_exists = role_id_exists THEN
            	WHILE role_id_x <= role_exists DO
                	SET role_id = TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(p_role_ids, ',', role_id_x), ',', -1));
        
                	INSERT INTO user_roles (user_id, role_id) VALUES (new_user_id, role_id);
        
                	SET role_id_x = role_id_x + 1;
            	END WHILE;
           ELSE
               SET error_message = CONCAT('Some of your given role_ids ', '[', REGEXP_REPLACE(p_role_ids, '\\s+', ''), ']', ' not found');
              
               SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = error_message;
           END IF;
       
       END IF;    
    
    COMMIT;

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_currency` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_currency`(
    IN p_currency_id BIGINT,
    IN p_code VARCHAR(3),
    IN p_name VARCHAR(70),
    IN p_symbol VARCHAR(10),
    IN p_is_deleted TEXT,
    out new_currency_id bigint
    
)
BEGIN
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

   		UPDATE currencies
    	SET
        code = COALESCE(p_name, code),
        name = COALESCE(p_name, name),
        symbol = COALESCE(p_symbol, symbol),
        is_deleted = COALESCE(p_is_deleted, is_deleted),
        updated_at = NOW()
    	WHERE id = p_currency_id;
   
   		SET new_currency_id = p_currency_id;
  
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_loan` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_loan`(
    IN p_loan_id BIGINT,
    IN p_all_task_completed_date DATETIME,
    IN p_document_number VARCHAR(255),
    IN p_document_received_date DATETIME,
    IN p_else_offered_by VARCHAR(100),
    IN p_file_path VARCHAR(255),
    IN p_loan_amount DECIMAL(15,2),
    IN p_loan_target TEXT,
    IN p_offered_by VARCHAR(100),
    IN p_los_document_number VARCHAR(255),
    IN p_review_completed_date DATETIME,
    IN p_review_type ENUM('PRINT', 'REVIEW'),
    IN p_currency_id BIGINT,
    IN p_loan_department_id BIGINT,
    IN p_loan_type_id BIGINT,
    IN p_reported_by_id BIGINT,
    IN p_responsible_by_id BIGINT,
    IN p_result_consideration VARCHAR(255),
    IN p_description TEXT,
    IN p_is_deleted TINYINT(1),
    IN p_clear_offered_by TINYINT(1),
    IN p_clear_else_offered_by TINYINT(1),
    IN p_clear_review_completed_date TINYINT(1),
    IN p_clear_all_task_completed_date TINYINT(1),
    IN p_clear_document_received_date TINYINT(1),
    IN p_clear_description TINYINT(1),
    IN p_clear_file_path TINYINT(1),
    IN p_original_file_name VARCHAR(255),
    IN p_clear_original_file_name TINYINT(1),
    IN p_clear_result_consideration TINYINT(1),
    out new_loan_id bigint
    
)
BEGIN
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

   		UPDATE loans
    	SET
        all_task_completed_date = CASE 
	        WHEN p_clear_all_task_completed_date IS TRUE THEN NULL ELSE COALESCE(p_all_task_completed_date, all_task_completed_date) END,
        offered_by = CASE 
	        WHEN p_clear_offered_by IS TRUE THEN NULL ELSE COALESCE(p_offered_by, offered_by) END,
        else_offered_by = CASE 
	        WHEN p_clear_else_offered_by IS TRUE THEN NULL ELSE COALESCE(p_else_offered_by, else_offered_by) END,
        file_path = CASE 
	        WHEN p_clear_file_path IS TRUE THEN NULL ELSE COALESCE(p_file_path, file_path) END,
        loan_amount = COALESCE(p_loan_amount, loan_amount),
        loan_target = COALESCE(p_loan_target, loan_target),
        document_number = COALESCE(p_document_number, document_number),
        los_document_number = COALESCE(p_los_document_number, los_document_number),
        review_completed_date = CASE 
	        WHEN p_clear_review_completed_date IS TRUE THEN NULL ELSE COALESCE(p_review_completed_date, review_completed_date) END,
	    review_type = COALESCE(p_review_type, review_type),
        document_received_date = CASE 
	        WHEN p_clear_document_received_date IS TRUE THEN NULL ELSE COALESCE(p_document_received_date, document_received_date) END,
        currency_id = COALESCE(p_currency_id, currency_id),
        loan_department_id = COALESCE(p_loan_department_id, loan_department_id),
        reported_by_id = COALESCE(p_reported_by_id, reported_by_id),
        responsible_by_id = COALESCE(p_responsible_by_id, responsible_by_id),
        result_consideration = CASE 
	        WHEN p_clear_result_consideration IS TRUE THEN NULL ELSE COALESCE(p_result_consideration, result_consideration) END,
        is_deleted = COALESCE(p_is_deleted, is_deleted),
        description = CASE 
	        WHEN p_clear_description IS TRUE THEN NULL ELSE COALESCE(p_description, description) END,
	    original_file_name = CASE 
	        WHEN p_clear_original_file_name IS TRUE THEN NULL ELSE COALESCE(p_original_file_name, original_file_name) END,
        updated_at = NOW()
    	WHERE id = p_loan_id;
   
   		SET new_loan_id = p_loan_id;
  
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_loan_approval` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_loan_approval`(
    IN p_loan_approval_id BIGINT,
    IN p_approve_completed_date DATETIME,
    In p_comment VARCHAR(255),
    IN p_file_path VARCHAR(255),
    IN p_status ENUM('APPROVED', 'PENDING', 'REJECTED'),
    IN p_loan_id BIGINT,
    IN p_loan_progress_type_id BIGINT,
    IN p_approved_by_id BIGINT,
    IN p_sent_by_id BIGINT,
    IN p_is_deleted TINYINT(1),
    IN p_clear_approve_completed_date TINYINT(1),
    IN p_clear_comment TINYINT(1),
    IN p_clear_file_path TINYINT(1),
    IN p_original_file_name VARCHAR(255),
    IN p_clear_original_file_name TINYINT(1),
    IN p_clear_approved_by TINYINT(1),
    IN p_clear_sent_by TINYINT(1),
    out new_loan_approval_id bigint
    
)
BEGIN
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

   		UPDATE loan_approvals
    	SET
        status = COALESCE(p_status, status),
        loan_id = COALESCE(p_loan_id, loan_id),
        loan_progress_type_id = COALESCE(p_loan_progress_type_id, loan_progress_type_id),
        approved_by_id = CASE 
	        WHEN p_clear_approved_by IS TRUE THEN NULL ELSE COALESCE(p_approved_by_id, approved_by_id) END,
        sent_by_id = CASE 
	        WHEN p_clear_sent_by IS TRUE THEN NULL ELSE COALESCE(p_sent_by_id, sent_by_id) END,
        is_deleted = COALESCE(p_is_deleted, is_deleted),
        approve_completed_date = CASE 
	        WHEN p_clear_approve_completed_date IS TRUE THEN NULL ELSE COALESCE(p_approve_completed_date, approve_completed_date) END,
        comment = CASE 
	        WHEN p_clear_comment IS TRUE THEN NULL ELSE COALESCE(p_comment, comment) END,
        file_path = CASE 
	        WHEN p_clear_file_path IS TRUE THEN NULL ELSE COALESCE(p_file_path, file_path) END,
	    original_file_name = CASE 
	        WHEN p_clear_original_file_name IS TRUE THEN NULL ELSE COALESCE(p_original_file_name, original_file_name) END,
        updated_at = NOW()
    	WHERE id = p_loan_approval_id;
   
   		SET new_loan_approval_id = p_loan_approval_id;
  
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_loan_consideration` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_loan_consideration`(
    IN p_loan_consideration_id BIGINT,
    IN p_comment VARCHAR(255),
    IN p_status VARCHAR(255),
    IN p_operated_id BIGINT,
    IN p_loan_approval_id BIGINT,
    IN p_clear_comment TINYINT(1),
    IN p_clear_operated TINYINT(1),
    IN p_clear_loan_approval TINYINT(1),
    out new_loan_consideration_id bigint
    
)
BEGIN
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

   		UPDATE loan_considerations
    	SET
        status = COALESCE(p_status, status),
        comment = CASE 
	        WHEN p_clear_comment IS TRUE THEN NULL ELSE COALESCE(p_comment, comment) END,
	    operated_id = CASE 
	        WHEN p_clear_operated_id IS TRUE THEN NULL ELSE COALESCE(p_operated_id, operated_id) END,
        loan_approval_id = CASE 
	        WHEN p_clear_loan_approval IS TRUE THEN NULL ELSE COALESCE(p_loan_approval_id, loan_approval_id) END,
        updated_at = NOW()
    	WHERE id = p_loan_consideration_id;
   
   		SET new_loan_consideration_id = p_loan_consideration_id;
  
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_loan_department` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_loan_department`(
    IN p_loan_department_id BIGINT,
    IN p_name VARCHAR(70),
    In p_code INT,
    IN p_is_deleted TINYINT(1),
    out new_loan_department_id bigint
    
)
BEGIN
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

   		UPDATE loan_departments
    	SET
        name = COALESCE(p_name, name),
        order_number = COALESCE(p_order_number, order_number),
        is_deleted = COALESCE(p_is_deleted, is_deleted),
        code = COALESCE(p_code, code),
        updated_at = NOW()
    	WHERE id = p_loan_department_id;
   
   		SET new_loan_department_id = p_loan_department_id;
  
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_loan_progress_type` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_loan_progress_type`(
    IN p_loan_progress_type_id BIGINT,
    IN p_name VARCHAR(70),
    In p_order_number INT,
    IN p_description TEXT,
    IN p_is_deleted TINYINT(1),
    IN p_clear_description TINYINT(1),
    IN p_is_result TINYINT(1),
    IN p_role_ids VARCHAR(255),
    IN p_clear_roles TINYINT(1),
    out new_loan_progress_type_id bigint
    
)
BEGIN
	DECLARE role_id bigint default NULL;
    DECLARE role_exists INT DEFAULT 0;
    DECLARE role_id_x INT DEFAULT 1;
    DECLARE role_id_exists INT DEFAULT 0;
   	DECLARE loan_progress_type_role_exists INT DEFAULT 0;
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

   		UPDATE loan_progress_types
    	SET
        name = COALESCE(p_name, name),
        order_number = COALESCE(p_order_number, order_number),
        is_deleted = COALESCE(p_is_deleted, is_deleted),
        is_result = COALESCE(p_is_result, is_result),
        description = CASE 
	        WHEN p_clear_description IS TRUE THEN NULL ELSE COALESCE(p_description, description) END,
        updated_at = NOW()
    	WHERE id = p_loan_progress_type_id;
    
        	IF p_clear_roles IS TRUE THEN
    		SELECT COUNT(*) INTO loan_progress_type_role_exists
        	FROM loan_progress_type_roles WHERE loan_progress_type_id = p_loan_progress_type_id;
        	IF loan_progress_type_role_exists > 0 THEN
        		DELETE FROM loan_progress_type_roles WHERE loan_progress_type_id = p_loan_progress_type_id;
        	END IF;
    	ELSE
    		IF p_role_ids IS NOT NULL THEN
    			SELECT COUNT(*) INTO loan_progress_type_role_exists
        		FROM loan_progress_type_roles WHERE loan_progress_type_id = p_loan_progress_type_id;
        		IF loan_progress_type_role_exists > 0 THEN
        			DELETE FROM loan_progress_type_roles WHERE loan_progress_type_id = p_loan_progress_type_id;
        		END IF;
           		SET role_id_exists = LENGTH(p_role_ids) - LENGTH(REPLACE(p_role_ids, ',', '')) + 1;
       
        		SELECT COUNT(*) INTO role_exists
        		FROM roles
        		WHERE FIND_IN_SET(id, REGEXP_REPLACE(p_role_ids, '\\s+', '')) > 0;
    
        		IF role_exists = role_id_exists THEN
            		WHILE role_id_x <= role_exists DO
                		SET role_id = TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(p_role_ids, ',', role_id_x), ',', -1));
        
            			INSERT INTO loan_progress_type_roles (loan_progress_type_id, role_id) VALUES (p_loan_progress_type_id, role_id);
        
                		SET role_id_x = role_id_x + 1;
            		END WHILE;
           		ELSE
               		SET error_message = CONCAT('Some of your given role_ids ', '[', REGEXP_REPLACE(p_role_ids, '\\s+', ''), ']', ' not found');
              
               		SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = error_message;
           		END IF;
       
       		END IF;   
    	END IF;
   
   		SET new_loan_progress_type_id = p_loan_progress_type_id;
  
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_loan_type` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_loan_type`(
    IN p_loan_type_id BIGINT,
    IN p_name VARCHAR(70),
    IN p_description TEXT,
    IN p_is_deleted TINYINT(1),
    IN p_clear_description TINYINT(1),
    out new_loan_type_id bigint
    
)
BEGIN
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

   		UPDATE loan_types
    	SET
        name = COALESCE(p_name, name),
        is_deleted = COALESCE(p_is_deleted, is_deleted),
        description = CASE 
	        WHEN p_clear_description IS TRUE THEN NULL ELSE COALESCE(p_description, description) END,
        updated_at = NOW()
    	WHERE id = p_loan_type_id;
   
   		SET new_loan_type_id = p_loan_type_id;
  
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_menu` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_menu`(
    IN p_menu_id BIGINT,
    IN p_title VARCHAR(255),
    IN p_icon VARCHAR(255),
    IN p_url VARCHAR(255),
    IN p_order_number INT,
    IN p_parent_id bigint,
    IN p_role_id bigint,
    IN p_is_deleted TINYINT(1),
    IN p_clear_icon TINYINT(1),
    IN p_clear_url TINYINT(1),
    IN p_clear_parent TINYINT(1),
    IN p_clear_role TINYINT(1),
    out new_menu_id bigint
    
)
BEGIN
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

   		UPDATE menus
    	SET
        title = COALESCE(p_title, title),
        icon = CASE 
	        WHEN p_clear_icon IS TRUE THEN NULL ELSE COALESCE(p_icon, icon) END,
        url = CASE 
	        WHEN p_clear_url IS TRUE THEN NULL ELSE COALESCE(p_url, url) END,
	    parent_id = CASE 
	        WHEN p_clear_parent IS TRUE THEN NULL ELSE COALESCE(p_parent_id, parent_id) END,
    	role_id = CASE 
	        WHEN p_clear_role IS TRUE THEN NULL ELSE COALESCE(p_role_id, role_id) END,
        order_number = COALESCE(p_order_number, order_number),
        is_deleted = COALESCE(p_is_deleted, is_deleted),
        updated_at = NOW()
    	WHERE id = p_menu_id;
   
   		SET new_menu_id = p_menu_id;
  
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_role` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_role`(
    IN p_role_id BIGINT,
    IN p_name VARCHAR(50),
    IN p_description TEXT,
    IN p_is_deleted TINYINT(1),
    IN p_clear_description TINYINT(1),
    out new_role_id bigint
    
)
BEGIN
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

   		UPDATE roles
    	SET
        name = COALESCE(p_name, name),
        is_deleted = COALESCE(p_is_deleted, is_deleted),
        description = CASE 
	        WHEN p_clear_description IS TRUE THEN NULL ELSE COALESCE(p_description, description) END,
        updated_at = NOW()
    	WHERE id = p_role_id;
   
   		SET new_role_id = p_role_id;
  
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_session` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_session`(
    IN p_session_id BIGINT,
    IN p_auth_token VARCHAR(255),
    IN p_auth_token_expiry DATETIME,
    IN p_refresh_token VARCHAR(255),
    IN p_refresh_token_expiry DATETIME,
    IN p_user_agent VARCHAR(255),
    IN p_ip_address VARCHAR(255),
    IN p_user_id BIGINT,
    IN p_is_deleted TINYINT(1),
    out new_session_id bigint
    
)
BEGIN
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;
	

   		UPDATE sessions
    	SET
		auth_token = COALESCE(p_auth_token, auth_token),
		auth_token_expiry = COALESCE(p_auth_token_expiry, auth_token_expiry),
		refresh_token = COALESCE(p_refresh_token, refresh_token),
		refresh_token_expiry = COALESCE(p_refresh_token_expiry, refresh_token_expiry),
		user_agent = COALESCE(p_user_agent, user_agent),
		ip_address = COALESCE(p_ip_address, ip_address),
		user_id = COALESCE(p_user_id, user_id),
		is_deleted = COALESCE(p_is_deleted, is_deleted),
        updated_at = NOW()
    	WHERE id = p_session_id;
   
   		SET new_session_id = p_session_id;

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `update_user` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_general_ci */ ;
DELIMITER ;;
CREATE DEFINER=`pth`@`localhost` PROCEDURE `update_user`(
    IN p_user_id BIGINT,
    IN p_eid VARCHAR(255),
    IN p_fullname VARCHAR(70),
    IN p_username VARCHAR(70),
    IN p_email VARCHAR(255),
    IN p_password VARCHAR(255),
    IN p_is_active TINYINT(1),
    IN p_is_deleted TINYINT(1),
    IN p_role_ids VARCHAR(255),
    IN p_last_login DATETIME,
    IN p_profile_image_path VARCHAR(255),
    IN p_clear_roles TINYINT(1),
    IN p_clear_profile_image_path TINYINT(1),
    IN p_clear_eid TINYINT(1),
    IN p_clear_fullname TINYINT(1),
    IN p_clear_email TINYINT(1),
    IN p_clear_last_login TINYINT(1),
    out new_user_id bigint
    
)
BEGIN
	DECLARE role_id bigint default NULL;
    DECLARE role_exists INT DEFAULT 0;
    DECLARE role_id_x INT DEFAULT 1;
    DECLARE role_id_exists INT DEFAULT 0;
   	DECLARE user_role_exists INT DEFAULT 0;
   
    DECLARE error_code VARCHAR(255) default NULL;
    DECLARE error_message VARCHAR(255) default NULL;
   
   	DECLARE EXIT HANDLER FOR SQLEXCEPTION, sqlwarning
   	BEGIN
	   	ROLLBACK;
	   	GET DIAGNOSTICS CONDITION 1
	   		error_message = MESSAGE_TEXT;
	   	
	   	SELECT error_message as error_message;
   		
	END;

   		UPDATE users
    	SET
        eid = CASE 
	        WHEN p_clear_eid IS TRUE THEN NULL ELSE COALESCE(p_eid, eid) END,
        fullname = CASE 
	        WHEN p_clear_fullname IS TRUE THEN NULL ELSE COALESCE(p_fullname, fullname) END,
	    email = CASE 
	        WHEN p_clear_email IS TRUE THEN NULL ELSE COALESCE(p_email, email) END,
        username = COALESCE(p_username, username),
        password = COALESCE(p_password, password),
        is_active = COALESCE(p_is_active, is_active),
        is_deleted = COALESCE(p_is_deleted, is_deleted),
        last_login = CASE 
	        WHEN p_clear_last_login IS TRUE THEN NULL ELSE COALESCE(p_last_login, last_login) END,
        profile_image_path = CASE 
	        WHEN p_clear_profile_image_path IS TRUE THEN NULL ELSE COALESCE(p_profile_image_path, profile_image_path) END,
        updated_at = NOW()
    	WHERE id = p_user_id;
    
    	IF p_clear_roles IS TRUE THEN
    		SELECT COUNT(*) INTO user_role_exists
        	FROM user_roles WHERE user_id = p_user_id;
        	IF user_role_exists > 0 THEN
        		DELETE FROM user_roles WHERE user_id = p_user_id;
        	END IF;
    	ELSE
    		IF p_role_ids IS NOT NULL THEN
    			SELECT COUNT(*) INTO user_role_exists
        		FROM user_roles WHERE user_id = p_user_id;
        		IF user_role_exists > 0 THEN
        			DELETE FROM user_roles WHERE user_id = p_user_id;
        		END IF;
           		SET role_id_exists = LENGTH(p_role_ids) - LENGTH(REPLACE(p_role_ids, ',', '')) + 1;
       
        		SELECT COUNT(*) INTO role_exists
        		FROM roles
        		WHERE FIND_IN_SET(id, REGEXP_REPLACE(p_role_ids, '\\s+', '')) > 0;
    
        		IF role_exists = role_id_exists THEN
            		WHILE role_id_x <= role_exists DO
                		SET role_id = TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(p_role_ids, ',', role_id_x), ',', -1));
        
            			INSERT INTO user_roles (user_id, role_id) VALUES (p_user_id, role_id);
        
                		SET role_id_x = role_id_x + 1;
            		END WHILE;
           		ELSE
               		SET error_message = CONCAT('Some of your given role_ids ', '[', REGEXP_REPLACE(p_role_ids, '\\s+', ''), ']', ' not found');
              
               		SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = error_message;
           		END IF;
       
       		END IF;   
    	END IF;
   
   		SET new_user_id = p_user_id;
  
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2024-12-03 13:28:28
