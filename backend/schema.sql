-- MySQL dump 10.13  Distrib 8.0.41, for Win64 (x86_64)
--
-- Host: localhost    Database: local_service_db
-- ------------------------------------------------------
-- Server version	8.0.41

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL,
  `service_id` int NOT NULL,
  `booking_time` datetime NOT NULL,
  `status` enum('pending','confirmed','completed','cancelled','awaiting_payment') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `customer_phone` varchar(20) DEFAULT NULL,
  `booking_details` text,
  `agreed_price` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `customer_id` (`customer_id`),
  KEY `service_id` (`service_id`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (10,2,10,'2025-11-20 19:33:00','confirmed','2025-11-03 14:03:38','9878987679','We want lunch for 100 peoples',NULL),(11,2,12,'2025-11-15 19:34:00','cancelled','2025-11-03 14:04:44','989797979','We need to fix switchboard',NULL),(12,2,11,'2025-11-04 20:01:00','confirmed','2025-11-03 14:33:09','64551515451','need to take pics of child\naddress:\n5465,2nd cross rr nagar\nbengaluru 560234',NULL),(13,2,11,'2025-11-20 15:43:00','confirmed','2025-11-04 10:13:53','8788685786','2nd cross,achit nagar',NULL),(14,2,10,'2025-11-14 17:37:00','confirmed','2025-11-06 12:07:43','87878676','1',NULL),(15,2,10,'2025-11-18 18:06:00','confirmed','2025-11-06 12:36:40','87878676','1',NULL),(16,2,11,'2025-11-14 18:15:00','confirmed','2025-11-06 12:45:48','87878676','1',NULL),(17,2,12,'2025-11-20 18:20:00','confirmed','2025-11-06 12:50:24','87878676','123',NULL),(18,2,11,'2025-11-28 10:25:00','confirmed','2025-11-07 04:56:05','87878676','2nd cross,achit nagar',NULL),(19,2,12,'2025-11-29 10:27:00','confirmed','2025-11-07 04:57:33','87878676','1',NULL),(20,2,10,'2025-11-14 11:43:00','confirmed','2025-11-07 06:13:42','87878676','1',NULL),(21,2,10,'2025-11-26 11:52:00','confirmed','2025-11-07 06:23:04','87878676','123',NULL),(22,2,10,'2025-11-18 17:50:00','confirmed','2025-11-09 12:20:54','87878676','123',NULL),(23,2,10,'2025-11-30 18:41:00','confirmed','2025-11-09 13:12:27','87878676','122344',50000.00),(24,2,10,'2025-11-17 18:52:00','confirmed','2025-11-09 13:22:48','87878676','123455',2000.00),(25,2,14,'2025-11-15 18:54:00','confirmed','2025-11-09 13:24:19','87878676','13223',15000.00),(26,2,10,'2025-11-20 19:04:00','confirmed','2025-11-09 13:34:45','87878676','123',12000.00),(27,2,25,'2025-11-20 19:55:00','confirmed','2025-11-09 14:26:12','7898789878','Need personal Chef\nAddress:\n4th cross Achit Nagar',15000.00),(28,11,13,'2025-11-30 20:06:00','pending','2025-11-09 14:37:58','7878987656','Need a DJ for Function on 30th Nov,\nAddress: 3454,4th cross, Achit Nagar 560107',NULL),(29,11,25,'2025-12-01 20:08:00','confirmed','2025-11-09 14:39:38','8789876789','Need a personal chef for december month.\nAddress: 4523.4th cross, Achit Nagar 560107',30000.00),(30,11,20,'2026-01-01 20:10:00','confirmed','2025-11-09 14:40:53','8909876789','I want to join musical classes from January next year',700.00),(31,2,26,'2025-11-30 20:18:00','confirmed','2025-11-09 14:50:11','9899988789','I want to make short movie. I want professional Videographer.\nAddress:3454,4th cross Achit Nagar,Soladevanahalli 560107',15000.00),(32,2,10,'2025-11-26 12:37:00','pending','2025-11-11 07:07:56','7898878898','123',NULL),(33,11,10,'2025-11-27 16:09:00','pending','2025-11-11 10:39:32','9878998767','Adrress:2343 4',NULL),(34,2,10,'2025-11-20 10:51:00','confirmed','2025-11-16 05:21:34','8789098789','1234556665',12000.00);
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `provider_profiles`
--

DROP TABLE IF EXISTS `provider_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `provider_profiles` (
  `user_id` int NOT NULL,
  `bio` text,
  `location` varchar(255) DEFAULT NULL,
  `phone_number` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `provider_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `provider_profiles`
--

LOCK TABLES `provider_profiles` WRITE;
/*!40000 ALTER TABLE `provider_profiles` DISABLE KEYS */;
INSERT INTO `provider_profiles` VALUES (3,'','',''),(4,'','',''),(6,'','',''),(7,'','',''),(8,'','',''),(9,'','',''),(10,'','',''),(12,'','','');
/*!40000 ALTER TABLE `provider_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` int NOT NULL AUTO_INCREMENT,
  `provider_id` int NOT NULL,
  `service_name` varchar(255) NOT NULL,
  `description` text,
  `price` decimal(10,2) NOT NULL,
  `category` varchar(100) NOT NULL,
  `service_type` varchar(100) NOT NULL,
  `phone_number` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `provider_id` (`provider_id`),
  CONSTRAINT `services_ibfk_1` FOREIGN KEY (`provider_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (10,4,'Pavan Catering','We will provide food',5000.00,'event-lifestyle','Catering','9879768768'),(11,4,'PD Photography','Professional Photography ',3000.00,'event-lifestyle','Photography','8798987987'),(12,4,'SP Electrical Services','We will fix Electrical problems',500.00,'home-maintenance','Electrical','7879876898'),(13,6,'DJ Suman','Let\'s Dance',7000.00,'event-lifestyle','DJ Services','983463827'),(14,6,'Suman videography','We will make buisness,ad,function videos',10000.00,'event-lifestyle','Videography','7680886545'),(15,7,'RD house relocation','Easy Moving',15000.00,'moving-delivery','House Relocation Service','9098990987'),(16,7,'RD furniture delivery','We will deliver furniture',3000.00,'moving-delivery','Furniture Delivery','7569987681'),(17,7,'RD packaging','Packaging Service',500.00,'moving-delivery','Packing Services','8978667876'),(18,8,'Avinash Math Tutoring','Teaching Math',200.00,'education-training','Math Tutoring','9987767898'),(19,8,'PJ Language Lessons','We will teach spanish, japanease, french and many more',600.00,'education-training','Language Lessons','8909878908'),(20,8,'PD Musical Classes','Let\'s Sing',500.00,'education-training','Music Lessons','8987678767'),(21,9,'Alex Security Services','Security Guards',30000.00,'home-assistance','Security Guard','9878987678'),(22,9,'AP childcare','childcare',10000.00,'home-assistance','Childcare','8980986784'),(23,10,'FD Gardening service','Gardening service',2000.00,'home-maintenance','Gardening','9809823567'),(24,10,'FD Painting','Painting walls',12000.00,'home-maintenance','Painting','9136427899'),(25,10,'FD Personal Chef','Make Tasty Food',10000.00,'home-assistance','Personal Chef','8789878989'),(26,12,'Jeeva Videography','Professional Cinematographer ',10000.00,'event-lifestyle','Videography','8977699789');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `full_name` varchar(255) NOT NULL,
  `role` enum('customer','provider','admin') NOT NULL DEFAULT 'customer',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'curl@test.com','$2b$10$i9OBiLIMQ3kS5BQAan6IpuG6oUWTuW78qbZf3HD3rjYwV0/zWDjT6','Test User Curl','customer','2025-10-29 10:50:51'),(2,'pavan@gmail.com','$2b$10$.CRUXAzu1r0AdgMxf3CcRO4X0QvbUODAl31lhZ.Ngbjy6E/T4NNDi','pavan','customer','2025-10-29 11:02:57'),(3,'suman@gmail.com','$2b$10$USG8sYwevqIRgKuLt1lAXe0jBeKVS6YRLGoFmDvvhIz/GZzkwtVBq','suman','provider','2025-10-29 11:25:05'),(4,'sp1@gmail.com','$2b$10$qfjTP5YQ.l1xCAhu7vn3e.At334tZ9glt4dfShjowvfMFm8Jkcxbq','sp1','provider','2025-10-29 11:26:51'),(5,'admin@gmail.com','$2b$10$FkJA26hKwsFwAWyp4lWAAeAx6cl5ugYur9xd2uEpiRnPQUzECsnWG','Admin','admin','2025-10-29 11:55:08'),(6,'sumank@gmail.com','$2a$10$fiGnprdXxRz9QXjHvUUfh.cmkFkXSMZ1TlGH8n6/vuYo5LCyQUDwG','Suman K','provider','2025-11-07 06:43:48'),(7,'pranav@gmail.com','$2a$10$mEEMD5JDGoOQpfum5TAA3u6g2g0x8GOqA5v3VLKnrmLt6rmdxzRge','Pranav','provider','2025-11-07 06:49:36'),(8,'pankaj@gmail.com','$2a$10$77jPm941HeGTISoGOs0tleMyFLMYZ48ZOgGhxccWWL45qkkQ0JpIy','Pankaj','provider','2025-11-07 06:57:14'),(9,'alex@gmail.com','$2a$10$GQZkc6pJ1.MxsRdBOQh5zO.Xe97071C6xdlBEtVKShD84hLGcO496','Alex','provider','2025-11-07 07:04:20'),(10,'sp2@gmail.com','$2a$10$eA5v3HK4Px7dlueRx1I22.WhnuHy1APUuBXaLDHLR9tJ2iC3NafdG','SP2','provider','2025-11-07 07:10:41'),(11,'prakash@gmail.com','$2a$10$yazJRwEbUrWhCN5OgdUyHuOr4/EG4e/f3WeHiXN3YEAFQBIOvtEg.','Prakash','customer','2025-11-09 12:26:58'),(12,'jeevan@gmail.com','$2a$10$ctbV7P2WtxIj0Lkz48G/TOFNDxvn8i23k0ITSJft5oEX6O1RaeKlm','Jeevan H','provider','2025-11-09 14:44:50'),(13,'abc@abc.com','$2a$10$MRb6wSudPxRP1u5nUWdrpeUmOqGyn2fmxu4jboFX6lJC2gK.jdzVC','123456','customer','2025-11-11 10:35:57'),(14,'hello@gmail.com','$2a$10$nvfDdM5c./2e6DTPsNZIt.qB16H7LTv4MYhHwXrKHjt7/hqhvbUR.','hello','customer','2025-11-16 05:03:30'),(15,'pavan1@acharya.ac.in','$2a$10$omuLjYE1L.93b5jZWEIE7eKcrNWcoGt7FW/HrXZZwS7QALnXzvcLK','aaaaaa','customer','2025-11-18 06:33:02');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-11-18 12:17:34
