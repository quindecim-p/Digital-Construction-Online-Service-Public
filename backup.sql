-- MySQL dump 10.13  Distrib 8.0.25, for Win64 (x86_64)
--
-- Host: localhost    Database: houses
-- ------------------------------------------------------
-- Server version	8.0.25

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
-- Table structure for table `applications`
--

DROP TABLE IF EXISTS `applications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `applications` (
  `buyer_id` bigint DEFAULT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint DEFAULT NULL,
  `submitted_at` datetime(6) DEFAULT NULL,
  `buyer_comment` text,
  `status` enum('PENDING','APPROVED','REJECTED','CANCELLED','CLOSED') DEFAULT NULL,
  `chat_id` binary(16) DEFAULT NULL,
  `closed_by_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKb4ujbl5ul1wj9mpxpx1tiqgf1` (`chat_id`),
  KEY `FKaak6ue83r0kc0lqsvn2p1md2x` (`buyer_id`),
  KEY `FKhm18k2os8y6nqh80nv10g5cb6` (`project_id`),
  KEY `FKn1tuwjt3sokfswetquf7u94s7` (`closed_by_id`),
  CONSTRAINT `FKaak6ue83r0kc0lqsvn2p1md2x` FOREIGN KEY (`buyer_id`) REFERENCES `users` (`id`),
  CONSTRAINT `FKhm18k2os8y6nqh80nv10g5cb6` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `FKn1tuwjt3sokfswetquf7u94s7` FOREIGN KEY (`closed_by_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `applications`
--

LOCK TABLES `applications` WRITE;
/*!40000 ALTER TABLE `applications` DISABLE KEYS */;
INSERT INTO `applications` VALUES (14,1,1,'2025-11-18 20:45:45.557443','Доброго времени суток. Хотел бы уточнить пару моментов по поводу дома. Свяжитесь со мной в удобное для Вас время.','APPROVED',_binary 'Q�\�WHA �U{o5\�v\'',NULL),(14,2,5,'2025-11-19 15:21:05.896449','','CANCELLED',NULL,NULL),(2,3,2,'2025-11-20 13:27:46.663588','Добрый день. Хочу купить Ваш дом.','REJECTED',NULL,NULL),(14,4,2,'2025-11-20 17:46:53.702896','Интересует посмотреть фото территории.','REJECTED',_binary 'X\�%Iw�:m2$u:\�',NULL),(2,5,1,'2025-11-21 18:43:25.680585','Готов купить','CLOSED',_binary '��\�\�a\�D��ћzI�\�',3);
/*!40000 ALTER TABLE `applications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attachments`
--

DROP TABLE IF EXISTS `attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attachments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `file_type` varchar(255) NOT NULL,
  `original_file_name` varchar(255) NOT NULL,
  `size` bigint NOT NULL,
  `stored_file_name` varchar(255) NOT NULL,
  `message_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKcf4ta8qdkixetfy7wnqfv3vkv` (`message_id`),
  CONSTRAINT `FKcf4ta8qdkixetfy7wnqfv3vkv` FOREIGN KEY (`message_id`) REFERENCES `messages` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attachments`
--

LOCK TABLES `attachments` WRITE;
/*!40000 ALTER TABLE `attachments` DISABLE KEYS */;
INSERT INTO `attachments` VALUES (1,'application/vnd.openxmlformats-officedocument.wordprocessingml.document','документ.docx',0,'d1ab7a6e-1be1-43f8-9cbc-716aecbe1529.docx',3),(2,'application/pdf','документ купли продажи.pdf',6140,'aa753e0e-28fd-4f55-b855-9a0e2affd1df.pdf',4),(3,'image/jpeg','derev_simf_01.jpg',248529,'46ee484b-e0be-4dac-99bf-fc2985136b9a.jpg',6),(4,'application/vnd.openxmlformats-officedocument.wordprocessingml.document','документы.docx',0,'ce8f21e5-f9d3-4305-862b-d6fdf98a0c51.docx',29);
/*!40000 ALTER TABLE `attachments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comments`
--

DROP TABLE IF EXISTS `comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comments` (
  `author_id` bigint DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint DEFAULT NULL,
  `text` text NOT NULL,
  `parent_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKn2na60ukhs76ibtpt9burkm27` (`author_id`),
  KEY `FKgkoamotsfr3mc0pwa1qrrmwhi` (`project_id`),
  KEY `FKlri30okf66phtcgbe5pok7cc0` (`parent_id`),
  CONSTRAINT `FKgkoamotsfr3mc0pwa1qrrmwhi` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `FKlri30okf66phtcgbe5pok7cc0` FOREIGN KEY (`parent_id`) REFERENCES `comments` (`id`),
  CONSTRAINT `FKn2na60ukhs76ibtpt9burkm27` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comments`
--

LOCK TABLES `comments` WRITE;
/*!40000 ALTER TABLE `comments` DISABLE KEYS */;
INSERT INTO `comments` VALUES (3,'2025-11-23 14:40:01.678378',6,1,'Задавайте любые вопросы',NULL),(14,'2025-11-23 14:40:36.354716',7,1,'Сколько ванных комнат в доме?',6);
/*!40000 ALTER TABLE `comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `faq_items`
--

DROP TABLE IF EXISTS `faq_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `faq_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `answer` text NOT NULL,
  `display_order` int DEFAULT NULL,
  `question` text NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `faq_items`
--

LOCK TABLES `faq_items` WRITE;
/*!40000 ALTER TABLE `faq_items` DISABLE KEYS */;
INSERT INTO `faq_items` VALUES (2,'Цифровое строительство - это подход, при котором проектирование, расчет и визуализация выполняются с помощью современных цифровых технологий. Это позволяет заранее увидеть будущий дом, минимизировать ошибки и снизить затраты.',0,'Что такое цифровое строительство и чем оно отличается от традиционного строительства домов?'),(3,'Вы можете создать карточку дома, указав материалы, их количество, стоимость и основные характеристики объекта.',1,'Как добавить новую постройку в систему?'),(4,'Да. Итоговая сумма рассчитывается автоматически на основе введённых материалов и их стоимости.',2,'Можно ли автоматически рассчитать стоимость постройки?'),(5,'Этапы заранее определены в системе и содержат статус, сроки, список задач и возможность загрузки фотоотчётов.',3,'Что включают этапы строительства?'),(6,'Да. Каждый этап можно отмечать как «запланирован», «в процессе» или «завершён».',4,'Можно ли изменять статус этапов строительства?'),(7,'Да. В журнале фиксируются даты, выполненные задачи и использованные материалы.',5,'Есть ли возможность вести журнал выполненных работ?'),(8,'Да. Система поддерживает загрузку и хранение различных документов: договоров, смет, чертежей и отчётов.',6,'Можно ли прикреплять документы к стройке?'),(9,'Это временная шкала, на которой отображаются этапы строительства и их длительность, что помогает контролировать сроки.',7,'Что такое план-график?'),(10,'Да. К каждому этапу можно прикрепить фотографии, чтобы фиксировать прогресс.',8,'Можно ли добавить фотоотчёты по этапам?'),(11,'Да. У каждого этапа есть перечень задач: что требуется выполнить и что уже сделано.',9,'Можно ли вести список задач по этапам?'),(12,'Доступ регулируется: данные видят только пользователи, которым предоставлены соответствующие права.',10,'Кому доступна информация о стройке?');
/*!40000 ALTER TABLE `faq_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorite_projects`
--

DROP TABLE IF EXISTS `favorite_projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorite_projects` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKj55y80mxkio86vm603dfwt117` (`user_id`,`project_id`),
  KEY `FKo0axg371la4274mwa7h4ou2kh` (`project_id`),
  CONSTRAINT `FK348x9a2dyiuly1sbwl11en2qy` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `FKo0axg371la4274mwa7h4ou2kh` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorite_projects`
--

LOCK TABLES `favorite_projects` WRITE;
/*!40000 ALTER TABLE `favorite_projects` DISABLE KEYS */;
INSERT INTO `favorite_projects` VALUES (1,1,2),(4,2,14),(5,5,14);
/*!40000 ALTER TABLE `favorite_projects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `messages`
--

DROP TABLE IF EXISTS `messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `messages` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `content` text NOT NULL,
  `is_read` bit(1) NOT NULL,
  `sent_at` datetime(6) DEFAULT NULL,
  `application_id` bigint NOT NULL,
  `sender_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKdbd0h6xo1m25hcrux3tkuc3kp` (`application_id`),
  KEY `FK4ui4nnwntodh6wjvck53dbk9m` (`sender_id`),
  CONSTRAINT `FK4ui4nnwntodh6wjvck53dbk9m` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`),
  CONSTRAINT `FKdbd0h6xo1m25hcrux3tkuc3kp` FOREIGN KEY (`application_id`) REFERENCES `applications` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
INSERT INTO `messages` VALUES (1,'Добрый вечер',_binary '\0','2025-11-20 17:59:27.256024',4,3),(2,'Здравствуйте. Надо обсудить условия по сделке.',_binary '\0','2025-11-20 17:59:53.407485',4,14),(3,'Прикреплен файл: документ.docx',_binary '\0','2025-11-20 20:21:20.991835',4,3),(4,'Прикреплен файл: документ купли продажи.pdf',_binary '\0','2025-11-20 20:27:30.059820',4,3),(5,'Дополнительно высылаю документ купли-продажи. Ознакомьтесь.',_binary '\0','2025-11-20 20:27:30.124604',4,3),(6,'Фото дома',_binary '\0','2025-11-20 20:32:13.034421',4,3),(7,'Спасибо',_binary '\0','2025-11-20 20:49:40.639915',4,14),(8,'В какое время я Вам могу позвонить? Надо уладить несколько организационных моментов и договориться о деталях',_binary '\0','2025-11-20 21:14:19.337980',4,3),(9,'Жду Вашего ответа',_binary '\0','2025-11-21 13:28:13.457535',4,3),(10,'Иван?',_binary '\0','2025-11-21 15:21:27.412315',4,3),(11,'Да, я здесь',_binary '\0','2025-11-21 15:21:54.331470',4,14),(12,'Отлично',_binary '\0','2025-11-21 15:46:39.403970',4,3),(13,'Уточните какие данные Вам еще нужны',_binary '\0','2025-11-21 15:48:11.047552',4,14),(14,'И сразу отправлю их',_binary '\0','2025-11-21 15:49:32.590402',4,14),(15,'Я подготовил все данные',_binary '\0','2025-11-21 16:20:25.561734',4,14),(16,'Отправляйте',_binary '\0','2025-11-21 16:31:36.230484',4,3),(17,'Секунду',_binary '\0','2025-11-21 16:36:44.121029',4,14),(18,'Жду',_binary '\0','2025-11-21 16:40:09.640420',4,3),(19,'Возникли небольшие проблемы',_binary '\0','2025-11-21 16:44:49.325218',4,14),(20,'Что случилось?',_binary '\0','2025-11-21 16:46:34.518040',4,3),(21,'Я могу чем-то помочь?',_binary '\0','2025-11-21 16:48:52.531759',4,3),(22,'Я думаю вряд ли',_binary '\0','2025-11-21 16:52:11.514650',4,14),(23,'Хорошо, ожидаю',_binary '\0','2025-11-21 16:57:00.006719',4,3),(24,'Спасиб',_binary '\0','2025-11-21 16:57:38.725513',4,14),(25,'Ну как успехи?',_binary '\0','2025-11-21 17:33:10.418658',4,3),(26,'В процессе',_binary '\0','2025-11-21 17:33:36.387812',4,14),(27,'Добрый день! Подскажите пожалуйста, в какое время Вам удобно обсудить условия сделки?',_binary '\0','2025-11-30 14:05:18.564041',1,14),(28,'Здравствуйте. В будние дни звоните в любое время.',_binary '\0','2025-11-30 14:05:47.374419',1,3),(29,'Также сейчас отправлю Вам документы для ознакомления.',_binary '\0','2025-11-30 14:06:16.884987',1,3),(30,'Отлично! Спасибо',_binary '\0','2025-11-30 14:06:36.148120',1,14),(31,'С документами ознакомился, есть пару вопросов. Завтра наберу Вам для уточнения',_binary '\0','2025-11-30 14:06:59.800991',1,14),(32,'Хорошо, буду ждать',_binary '\0','2025-11-30 14:07:13.359063',1,3);
/*!40000 ALTER TABLE `messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) DEFAULT NULL,
  `is_read` bit(1) NOT NULL,
  `message` varchar(255) NOT NULL,
  `user_id` bigint NOT NULL,
  `reference_id` bigint DEFAULT NULL,
  `type` enum('APPLICATION','CHAT','COMMENT','REVIEW','SYSTEM') DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK9y21adhxn0ayjhfocscqox7bh` (`user_id`),
  CONSTRAINT `FK9y21adhxn0ayjhfocscqox7bh` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (4,'2025-11-28 16:30:50.436394',_binary '','Статус вашей заявки на объект \"LakeSide Four - квартальный дом у воды\" изменен на: Одобрено',14,4,'APPLICATION'),(5,'2025-11-28 16:37:03.992408',_binary '\0','Статус вашей заявки на объект \"LakeSide Four - квартальный дом у воды\" изменен на: Отклонено',14,4,'APPLICATION');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_data`
--

DROP TABLE IF EXISTS `personal_data`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_data` (
  `id` bigint NOT NULL,
  `company_name` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `first_name` varchar(255) DEFAULT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `phone_number` varchar(255) NOT NULL,
  `realtor_info` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK8l7khabpjeh7aui8h4vlkw3kb` (`email`),
  CONSTRAINT `FKtqna2w2qjgdtaspkocnxsl9e6` FOREIGN KEY (`id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_data`
--

LOCK TABLES `personal_data` WRITE;
/*!40000 ALTER TABLE `personal_data` DISABLE KEYS */;
INSERT INTO `personal_data` VALUES (1,NULL,'pavelandreenko409@gmail.com','Павел','Андреенко','+375445712271',NULL),(2,NULL,'igor@gmail.com','Игорь','Игорев','+375298678474',NULL),(3,'ОАО \"Риелтор\"','oleg@gmail.com','Олег','Олегов','+375449285592','Признан одним из лучших риелторов 2025 года по версии AXA'),(5,'ОАО \"Риелтор\"','vlad@gmail.com','Влад','Владов','+375298678470','Лучшие работник 2025г.'),(14,NULL,'ivan@gmail.com','Иван','Иванов','+375298678473',NULL),(15,'ООО \"Белстрой\"','dima@gmail.com','Дима','Димов','+375449288585','Профессионал своего дела'),(21,'','vovavovan811@gmail.com','Вова','Вованов','+375291231234','');
/*!40000 ALTER TABLE `personal_data` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_images`
--

DROP TABLE IF EXISTS `project_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project_images` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKoej10untas4roy2rqxcmbdj42` (`project_id`),
  CONSTRAINT `FKoej10untas4roy2rqxcmbdj42` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_images`
--

LOCK TABLES `project_images` WRITE;
/*!40000 ALTER TABLE `project_images` DISABLE KEYS */;
INSERT INTO `project_images` VALUES (4,2,'/uploads/ced85be0-91d8-44b4-a278-22e84413fc6d.jpg'),(5,2,'/uploads/93b29543-d64f-47e0-bc59-ae00a46874bc.jpg'),(6,5,'/uploads/71323a68-992d-4818-adff-82dd8deecc3d.jpg'),(7,5,'/uploads/4cc90ea2-28b0-4e43-882c-03577ab30e8f.jpg'),(8,1,'/uploads/ce240edb-e7fb-497b-a054-a95d706143cf.png'),(10,1,'/uploads/3b3a667c-84f8-4326-b494-3c3617c6684e.jpg'),(12,6,'/uploads/96e4302d-75e3-4f0e-9bcb-6e701e705a40.jpg');
/*!40000 ALTER TABLE `project_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_views`
--

DROP TABLE IF EXISTS `project_views`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project_views` (
  `project_id` bigint NOT NULL,
  `user_id` bigint NOT NULL,
  PRIMARY KEY (`project_id`,`user_id`),
  KEY `FKb77ph1baup9gsm9tircls375g` (`user_id`),
  CONSTRAINT `FK960p7m9hqmhk1eqbdc8riqiou` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `FKb77ph1baup9gsm9tircls375g` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_views`
--

LOCK TABLES `project_views` WRITE;
/*!40000 ALTER TABLE `project_views` DISABLE KEYS */;
INSERT INTO `project_views` VALUES (1,14),(2,14);
/*!40000 ALTER TABLE `project_views` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `projects` (
  `area` double DEFAULT NULL,
  `floor_count` int DEFAULT NULL,
  `price` decimal(38,2) DEFAULT NULL,
  `room_count` int DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `seller_id` bigint DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `description` text,
  `map_coordinates` varchar(255) DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `status` enum('FOR_SALE','SOLD','UNDER_CONSTRUCTION') DEFAULT NULL,
  `house_area` double NOT NULL,
  `latitude` double DEFAULT NULL,
  `longitude` double DEFAULT NULL,
  `plot_area` double DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `view_count` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKt9w9p5fsd4eydghuh7vf1hwt6` (`seller_id`),
  CONSTRAINT `FKt9w9p5fsd4eydghuh7vf1hwt6` FOREIGN KEY (`seller_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `projects`
--

LOCK TABLES `projects` WRITE;
/*!40000 ALTER TABLE `projects` DISABLE KEYS */;
INSERT INTO `projects` VALUES (NULL,2,600000.00,8,'2025-11-16 14:42:04.976554',1,3,'Весковая улица, 27, деревня Строчица, Щомыслицкий сельсовет, Минский район','Этот дачный дом отлично подойдет для большой семьи, которая хочет каждый день видеть за окном чистое, прекрасное озеро.',NULL,'Дачный домик на берегу озера','FOR_SALE',310,53.821342,27.364507,15,'2025-11-30 13:57:33.100605',3),(NULL,1,350000.00,4,'2025-11-16 17:24:49.075294',2,3,'улица Дворищи, 13А, Минск','Добро пожаловать в LakeSide Four - современный одноэтажный дом на 4 отдельные квартиры, расположенный на живописном берегу озера. Это идеальный вариант для инвесторов, небольшой семьи, мини-отеля или аренды премиум-класса.\n\nКаждая квартира обладает отдельным входом, собственной террасой и полноценной планировкой с кухней, санузлом и спальней. Панорамные окна наполнены естественным светом и открывают вид на воду и зелёную зону.\n\nУчасток площадью до 14 соток позволяет организовать парковку, зону барбекю, детскую площадку или общую лаунж-зону у воды. Рядом - чистый воздух, матовое зеркало озера, пешеходные тропы и всё необходимое для спокойной и комфортной жизни.\n\nLakeSide Four - это сочетание уединения, природы и выгодной инвестиции в растущий сегмент загородной недвижимости Минска.',NULL,'LakeSide Four - квартальный дом у воды','FOR_SALE',180,53.846385,27.599524,10,'2025-12-07 12:31:07.730573',124),(NULL,1,450000.00,7,'2025-11-18 16:52:39.028454',5,5,'Подольская улица, 61, Минск','Представляем GreenHaven - современный и просторный дачный дом на два этажа с 7 удобными комнатами, идеально подходящий для семьи, отдыха на природе или круглогодичного проживания.\n\nДом выполнен в практичном и тёплом стиле: просторная кухня-гостиная, несколько спален, кабинет, гостевые комнаты и большие окна, наполняющие дом светом. Планировка позволяет легко организовать комфортное пространство для каждого члена семьи.\n\nУчасток площадью до 10 соток отлично подходит для сада, огорода, зоны барбекю, бани или уютных летних посиделок. Тихий район, свежий воздух и комфортная транспортная доступность делают этот дом отличным вариантом для тех, кто хочет сочетать спокойную дачную жизнь с удобством близости к городу.\n\nGreenHaven - это ваш личный уголок природы, идеальный для отдыха, творчества и семейной гармонии.',NULL,'GreenHaven - уютный дачный дом для большой семьи','UNDER_CONSTRUCTION',240,52.957795,27.586265,13,'2025-11-19 15:40:26.918491',30),(NULL,1,800000.00,6,'2025-11-21 18:51:17.937241',6,3,'улица Берёзовая Аллея, 30, агрогородок Колодищи, Минский район','Продаётся просторный дачный дом на 1 этаже, включающий 6 светлых и тёплых комнат. Дом идеально подойдёт для большой семьи или тех, кто ценит пространство и уют. Спокойный район, чистый воздух, хорошая транспортная доступность. На участке достаточно места для сада, зоны отдыха или дополнительных построек. Подходит как для постоянного проживания, так и в качестве загородной дачи.',NULL,'Уютный дачный дом в тихом районе','FOR_SALE',95,53.890203,27.751241,8,'2025-12-07 12:31:15.436911',0);
/*!40000 ALTER TABLE `projects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reports`
--

DROP TABLE IF EXISTS `reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reports` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `content` text NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `resolved_at` datetime(6) DEFAULT NULL,
  `status` enum('OPEN','RESOLVED') NOT NULL,
  `author_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKb6m0c7yr0xjys3y3uwhgopmao` (`author_id`),
  CONSTRAINT `FKb6m0c7yr0xjys3y3uwhgopmao` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reports`
--

LOCK TABLES `reports` WRITE;
/*!40000 ALTER TABLE `reports` DISABLE KEYS */;
INSERT INTO `reports` VALUES (1,'Не загружается каталог с обьявлениями','2025-11-19 19:21:57.578294',NULL,'OPEN',14),(2,'Не могу поменять пароль','2025-11-19 19:24:45.483196','2025-11-19 19:25:04.226471','RESOLVED',2);
/*!40000 ALTER TABLE `reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `rating` int NOT NULL,
  `author_id` bigint DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint DEFAULT NULL,
  `recipient_id` bigint DEFAULT NULL,
  `text` text,
  PRIMARY KEY (`id`),
  KEY `FKse5kx11600wtv0jh9jobvrdpi` (`author_id`),
  KEY `FKardcqy60f05ca7v9eg3o1rn8p` (`project_id`),
  KEY `FKp90xujel6y986vir62yyjmq66` (`recipient_id`),
  CONSTRAINT `FKardcqy60f05ca7v9eg3o1rn8p` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `FKp90xujel6y986vir62yyjmq66` FOREIGN KEY (`recipient_id`) REFERENCES `users` (`id`),
  CONSTRAINT `FKse5kx11600wtv0jh9jobvrdpi` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (5,14,'2025-11-18 18:50:34.888424',1,1,3,'Стильный, современный дом');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `site_content`
--

DROP TABLE IF EXISTS `site_content`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `site_content` (
  `id` varchar(50) NOT NULL,
  `content` text NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `site_content`
--

LOCK TABLES `site_content` WRITE;
/*!40000 ALTER TABLE `site_content` DISABLE KEYS */;
INSERT INTO `site_content` VALUES ('CONTACTS_ADDRESS','г. Минск, ул. Комсомольская, д. 28'),('CONTACTS_EMAIL','primeestates@gmail.com'),('CONTACTS_PHONE','+37529831929');
/*!40000 ALTER TABLE `site_content` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `last_login_date` datetime(6) DEFAULT NULL,
  `registration_date` datetime(6) DEFAULT NULL,
  `login` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('ROLE_ADMIN','ROLE_BUYER','ROLE_SELLER') NOT NULL,
  `password_reset_token` varchar(255) DEFAULT NULL,
  `token_expiry_date` datetime(6) DEFAULT NULL,
  `locked` bit(1) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKow0gan20590jrb00upg3va2fn` (`login`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'2025-12-20 20:02:15.464402','2025-11-01 18:35:53.009894','admin','$2a$10$p/6vLV0Oqf0FXmHPYLswZupWCeordLQAcPkwapLO/NTdrjyzw4rry','ROLE_ADMIN','dc04a396-b1ab-48a7-a9c8-db47d0744e45','2025-11-30 19:00:34.968865',_binary '\0'),(2,'2025-11-23 15:22:44.738077','2025-11-02 16:43:27.077031','Igor','$2a$10$SLhNxZ2sivYddxKU1ql/A.zpBsQaAG8/qETFiRkrhOkpcaUu6a.4O','ROLE_BUYER',NULL,NULL,_binary '\0'),(3,'2025-12-07 12:30:56.101764','2025-11-02 18:06:13.941295','Oleg','$2a$10$pL/bodnU6i4xYQh32FOlHONPibUBXdv18McXdt4HkCDYP5/xUk7jS','ROLE_SELLER',NULL,NULL,_binary '\0'),(5,'2025-11-23 14:51:10.196448','2025-11-02 18:18:53.582394','Vlad','$2a$10$ATiSIauOOdVF3mY/Jt36..Jnxm6hXkW/gouFUq8g4Gnu5w62jI7g6','ROLE_SELLER',NULL,NULL,_binary '\0'),(14,'2025-11-30 18:05:33.087270','2025-11-16 11:59:26.381722','Ivan','$2a$10$f2hG73zhjRWlUBaQ8WfDoOLs7L6tkEqC.U1dtOt6DLyw0q9Ece0HG','ROLE_BUYER',NULL,NULL,_binary '\0'),(15,'2025-11-21 15:18:34.320233','2025-11-16 12:11:35.820845','Dima','$2a$10$ehNmWMkfESG8qobdRmCgruxJ6PLI8cILPZHkcUxiP.sr8bQUESi9S','ROLE_SELLER',NULL,NULL,_binary ''),(21,NULL,'2025-11-23 21:31:57.046234','Vova','$2a$10$Qjubk37OYoemAa5Lhn4DzeVo9O25/uSaaqWQkiWKd/C6ZWMCVns0G','ROLE_BUYER','64cba078-e1c7-4a25-a8be-8040e702997d','2025-11-25 21:47:43.309993',_binary '\0');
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

-- Dump completed on 2025-12-21 19:36:11
