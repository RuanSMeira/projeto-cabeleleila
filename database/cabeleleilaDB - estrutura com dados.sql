-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: cabeleleila
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `agendamento`
--

LOCK TABLES `agendamento` WRITE;
/*!40000 ALTER TABLE `agendamento` DISABLE KEYS */;
INSERT INTO `agendamento` VALUES (1,'2026-12-16','11:30:00','CONCLUIDO',20,35.00,4),(2,'2026-12-16','12:00:00','CONFIRMADO',20,35.00,4),(3,'2026-12-16','10:00:00','CONCLUIDO',50,103.00,4),(4,'2026-12-19','11:30:00','PENDENTE',30,68.00,4),(5,'2026-12-23','11:00:00','CONFIRMADO',50,103.00,1);
/*!40000 ALTER TABLE `agendamento` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `agendamento_servicos`
--

LOCK TABLES `agendamento_servicos` WRITE;
/*!40000 ALTER TABLE `agendamento_servicos` DISABLE KEYS */;
INSERT INTO `agendamento_servicos` VALUES (1,20,35.00,'PENDENTE',1,5),(2,20,35.00,'PENDENTE',2,5),(3,20,35.00,'PENDENTE',3,5),(4,30,68.00,'PENDENTE',3,6),(5,30,68.00,'PENDENTE',4,6),(6,20,35.00,'PENDENTE',5,5),(7,30,68.00,'PENDENTE',5,6);
/*!40000 ALTER TABLE `agendamento_servicos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `servicos`
--

LOCK TABLES `servicos` WRITE;
/*!40000 ALTER TABLE `servicos` DISABLE KEYS */;
INSERT INTO `servicos` VALUES (5,'Tirar cutícula e processo de esmaltação.',20,'Unha',35.00),(6,'Remoção de pelos na cera',30,'Depilação',68.00);
/*!40000 ALTER TABLE `servicos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'maria.teste@email.com','Maria Teste','USER','$2a$10$0/ZD1aS0jZZWcva9Uxs50u7IW6dGQQgG0tjrbTRpYw8/CTkCHPK6m','11999999999'),(2,'admin@cabeleleila.com','Administrador','ADMIN','$2a$10$/Nhofkh5yjhDX1LDwfsineGmIwsha4EGW9wqljHIJuA8VBhZMMfaK',NULL),(4,'ruan@gmail.com','Ruan','USER','$2a$10$rHXpEx.UuErG9a/fPI0hXelQHvwxX5iVM/OH6TpQAC78ezX7o5jiO','11956987700'),(5,'joana.teste@email.com','Joana Teste','USER','$2a$10$n8DNyBv3klIKCpXWd0CsueVBbpjVWRKZFqflObdcQYU7itEz3YO7.','11988887777');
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

-- Dump completed on 2026-12-16 14:24:10
