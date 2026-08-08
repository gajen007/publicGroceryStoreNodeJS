-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Apr 05, 2026 at 07:02 PM
-- Server version: 8.0.45-0ubuntu0.24.04.1
-- PHP Version: 8.3.6

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `groceryStore`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

CREATE TABLE `admin` (
  `adminID` int NOT NULL,
  `adminEmail` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL,
  `adminPassword` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `admin`
--

INSERT INTO `admin` (`adminID`, `adminEmail`, `adminPassword`) VALUES
(1, 'admin@gmail.com', '0192023a7bbd73250516f069df18b500');

-- --------------------------------------------------------

--
-- Table structure for table `assignments`
--

CREATE TABLE `assignments` (
  `assignmentID` bigint UNSIGNED NOT NULL,
  `driverID` bigint NOT NULL,
  `orderID` bigint NOT NULL,
  `status` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `awaitedSince` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `acceptedOrRejectedAt` timestamp NULL DEFAULT NULL,
  `pickedOrWithdrawnAt` timestamp NULL DEFAULT NULL,
  `deliveredOrReturnedAt` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `categoryID` int NOT NULL,
  `categoryName` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL,
  `imageURL` text COLLATE utf8mb3_unicode_ci,
  `status` varchar(50) COLLATE utf8mb3_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `description` text COLLATE utf8mb3_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`categoryID`, `categoryName`, `imageURL`, `status`, `description`) VALUES
(1, 'Vegetables', 'images/categoryImages/1/vegetables.jpeg', 'ACTIVE', 'All kinds of Vegetables'),
(2, 'Flour', 'images/categoryImages/2/flours.jpg', 'ACTIVE', 'All types of Flours'),
(3, 'Oils', 'images/categoryImages/3/oils.png', 'ACTIVE', 'All types of Cooking Oils'),
(4, 'Fruits', 'images/categoryImages/4/Fruits.jpeg', 'ACTIVE', 'Fresh & Seasonal'),
(5, 'Fish & Seafood', 'images/categoryImages/5/seafood.jpeg', 'ACTIVE', 'Imported & indigenous'),
(6, 'Beverages', 'images/categoryImages/6/beverages.jpg', 'ACTIVE', 'Non Alcoholic'),
(7, 'Rice & Grains', 'images/categoryImages/7/grains.jpg', 'ACTIVE', 'All rice & Grains'),
(8, 'Meats', 'images/categoryImages/8/maxresdefault.jpg', 'ACTIVE', 'Chicken Mutton Beef Pork'),
(9, 'Dairy', 'images/categoryImages/9/dairy.webp', 'ACTIVE', 'Milk & others'),
(10, 'Bakery', 'images/categoryImages/10/Bakery.jpeg', 'ACTIVE', 'Bread to Bagel');

-- --------------------------------------------------------

--
-- Table structure for table `chats`
--

CREATE TABLE `chats` (
  `recordID` bigint UNSIGNED NOT NULL,
  `orderID` bigint UNSIGNED NOT NULL,
  `sentBy` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `opponentType` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `sent` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `customerID` int NOT NULL,
  `customerName` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL,
  `customerEmail` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL,
  `customerPassword` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`customerID`, `customerName`, `customerEmail`, `customerPassword`) VALUES
(1, 'Customer', 'customer@gmail.com', 'f4ad231214cb99a985dff0f056a36242');

-- --------------------------------------------------------

--
-- Table structure for table `drivers`
--

CREATE TABLE `drivers` (
  `driverID` bigint UNSIGNED NOT NULL,
  `driverName` longtext CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `driverEmail` longtext CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `driverPassword` longtext CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `drivers`
--

INSERT INTO `drivers` (`driverID`, `driverName`, `driverEmail`, `driverPassword`) VALUES
(1, 'Driver_A', 'driver_a@gmail.com', 'c974f63abee678d0e103167ad9c813a5'),
(2, 'Driver_B', 'driver_b@gmail.com', 'c974f63abee678d0e103167ad9c813a5'),
(3, 'Driver_C', 'driver_c@gmail.com', 'c974f63abee678d0e103167ad9c813a5'),
(4, 'Driver_D', 'driver_d@gmail.com', 'c974f63abee678d0e103167ad9c813a5'),
(5, 'Driver_E', 'driver_e@gmail.com', 'c974f63abee678d0e103167ad9c813a5'),
(6, 'Driver_F', 'driver_f@gmail.com', 'c974f63abee678d0e103167ad9c813a5'),
(7, 'Driver_G', 'driver_g@gmail.com', 'c974f63abee678d0e103167ad9c813a5'),
(8, 'Driver_H', 'driver_h@gmail.com', 'c974f63abee678d0e103167ad9c813a5'),
(9, 'Driver_I', 'driver_i@gmail.com', 'c974f63abee678d0e103167ad9c813a5'),
(10, 'Driver_J', 'driver_j@gmail.com', 'c974f63abee678d0e103167ad9c813a5');

-- --------------------------------------------------------

--
-- Table structure for table `orderedProducts`
--

CREATE TABLE `orderedProducts` (
  `entryid` int NOT NULL,
  `orderid` int NOT NULL,
  `productID` int NOT NULL,
  `quantity` decimal(11,2) NOT NULL,
  `remarks` text COLLATE utf8mb3_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `orderID` int NOT NULL,
  `customerPhone` varchar(20) COLLATE utf8mb3_unicode_ci NOT NULL,
  `customerAddress` text COLLATE utf8mb3_unicode_ci,
  `customerEmail` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL,
  `totalValue` decimal(10,2) NOT NULL DEFAULT '0.00',
  `createdOn` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `serveTime` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `serveType` varchar(50) COLLATE utf8mb3_unicode_ci NOT NULL DEFAULT 'pickUp',
  `status` varchar(50) COLLATE utf8mb3_unicode_ci NOT NULL DEFAULT 'New',
  `remarks` text COLLATE utf8mb3_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `productID` int NOT NULL,
  `productName` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL,
  `unitPrice` decimal(6,2) NOT NULL DEFAULT '1.00',
  `measuredBy` varchar(100) COLLATE utf8mb3_unicode_ci NOT NULL,
  `imageURL` text COLLATE utf8mb3_unicode_ci,
  `status` varchar(50) COLLATE utf8mb3_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `categoryID` int NOT NULL DEFAULT '1',
  `description` text COLLATE utf8mb3_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`productID`, `productName`, `unitPrice`, `measuredBy`, `imageURL`, `status`, `categoryID`, `description`) VALUES
(1, 'Carrot', 5.00, 'Kilogram', 'images/productImages/1/carrot.jpeg', 'ACTIVE', 1, 'Fresh'),
(2, 'Egg Plant', 6.00, 'Kilogram', 'images/productImages/2/eggPlant.jpeg', 'ACTIVE', 1, 'Imported'),
(3, 'Cauliflower', 9.00, 'Kilogram', 'images/productImages/3/cauliflower.jpeg', 'ACTIVE', 1, 'Made in Canada'),
(4, 'Red Rice Flour', 7.00, 'Kilogram', 'images/productImages/4/redRiceFLour.jpeg', 'ACTIVE', 2, 'Roasted'),
(5, 'Wheat Flour', 5.00, 'Kilogram', 'images/productImages/5/wheatFlour.png', 'ACTIVE', 2, 'Whole grain'),
(6, 'Corn Flour', 8.00, 'Kilogram', 'images/productImages/6/cornFLour.jpg', 'ACTIVE', 2, 'Imported'),
(7, 'Palm Oil', 8.00, 'Litre', 'images/productImages/7/palmOil.png', 'ACTIVE', 3, 'Plastic Bottle'),
(8, 'Coconut Oil', 15.00, 'Litre', 'images/productImages/8/coconutOil.png', 'ACTIVE', 3, 'Frozen Bottle'),
(9, 'Sunflower Oil', 10.00, 'Litre', 'images/productImages/9/sunflowerOil.png', 'ACTIVE', 3, '2 Litres Can'),
(10, 'Banana', 2.99, 'Kilogram', 'images/productImages/10/banana.jpg', 'ACTIVE', 4, 'Organic'),
(11, 'Apple', 0.99, 'Number', 'images/productImages/11/apple.jpg', 'ACTIVE', 4, 'Red Apple'),
(12, 'Mango', 1.99, 'Number', 'images/productImages/12/mango.png', 'ACTIVE', 4, 'Fresh'),
(13, 'Shrimp', 6.00, 'Kilogram', 'images/productImages/13/shrimp.png', 'ACTIVE', 5, 'Fresh'),
(14, 'Squid', 5.00, 'Kilogram', 'images/productImages/14/squid.png', 'ACTIVE', 5, 'Frozen'),
(15, 'Caned Pop', 1.00, 'Number', 'images/productImages/15/cans.png', 'ACTIVE', 6, 'Carbonated'),
(16, 'Tilda Basmati Rice', 13.00, 'Kilogram', 'images/productImages/16/20013920_front_a06_@2.png', 'ACTIVE', 7, 'Bagged only'),
(17, 'Apna Soya Packet', 6.00, 'Number', 'images/productImages/17/apnaSoya.jpg', 'ACTIVE', 7, 'Packed as 300g'),
(18, 'Mysore Dhal', 0.00, 'Number', 'images/productImages/18/raniMasoorDhal.jpg', 'ACTIVE', 7, 'From Mysore'),
(19, 'Potatoes', 7.00, 'Kilogram', 'images/productImages/19/Potatoes.jpg', 'ACTIVE', 1, 'by weight'),
(20, 'Okra', 4.00, 'Kilogram', 'images/productImages/20/Okra.jpg', 'ACTIVE', 1, 'by weight'),
(21, 'Onions', 5.00, 'Kilogram', 'images/productImages/21/onions.jpg', 'ACTIVE', 1, 'By weight'),
(22, 'Green Chili', 2.00, 'Kilogram', 'images/productImages/22/greenChili.png', 'ACTIVE', 1, 'By weight'),
(23, 'Whole Chicken', 15.00, 'Kilogram', 'images/productImages/23/chicken.webp', 'ACTIVE', 8, 'Whole by weight; deskinned'),
(24, 'Pork', 17.00, 'Kilogram', 'images/productImages/24/pork.jpg', 'ACTIVE', 8, 'Can be cut as pieces'),
(25, 'Mutton', 16.00, 'Kilogram', 'images/productImages/25/mutton.jpg', 'ACTIVE', 8, 'Mostly by pieces'),
(26, 'Beef', 20.00, 'Kilogram', 'images/productImages/26/Beef.jpeg', 'ACTIVE', 8, 'By weight'),
(27, 'Milk', 13.00, 'Litre', 'images/productImages/27/mikPacket.webp', 'ACTIVE', 9, '2 Litres each'),
(28, 'Curd', 4.00, 'Number', 'images/productImages/28/curd.jpeg', 'ACTIVE', 9, '200ml each'),
(29, 'Kraft Cheese', 6.00, 'Number', 'images/productImages/29/Cheese.jpg', 'ACTIVE', 9, '500g each'),
(30, 'Butter', 6.00, 'Number', 'images/productImages/30/butter.webp', 'ACTIVE', 9, '300g each'),
(31, 'Bagel', 2.00, 'Number', 'images/productImages/31/Bagel.jpeg', 'ACTIVE', 10, 'All kinds of Bagels');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`adminID`);

--
-- Indexes for table `assignments`
--
ALTER TABLE `assignments`
  ADD PRIMARY KEY (`assignmentID`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`categoryID`);

--
-- Indexes for table `chats`
--
ALTER TABLE `chats`
  ADD PRIMARY KEY (`recordID`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`customerID`);

--
-- Indexes for table `drivers`
--
ALTER TABLE `drivers`
  ADD PRIMARY KEY (`driverID`);

--
-- Indexes for table `orderedProducts`
--
ALTER TABLE `orderedProducts`
  ADD PRIMARY KEY (`entryid`),
  ADD KEY `fk_op_order` (`orderid`),
  ADD KEY `fk_op_product` (`productID`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`orderID`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`productID`),
  ADD KEY `fk_product_category` (`categoryID`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin`
--
ALTER TABLE `admin`
  MODIFY `adminID` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `assignments`
--
ALTER TABLE `assignments`
  MODIFY `assignmentID` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `categoryID` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `chats`
--
ALTER TABLE `chats`
  MODIFY `recordID` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `customers`
--
ALTER TABLE `customers`
  MODIFY `customerID` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `drivers`
--
ALTER TABLE `drivers`
  MODIFY `driverID` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `orderedProducts`
--
ALTER TABLE `orderedProducts`
  MODIFY `entryid` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `orderID` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `productID` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `orderedProducts`
--
ALTER TABLE `orderedProducts`
  ADD CONSTRAINT `fk_op_order` FOREIGN KEY (`orderid`) REFERENCES `orders` (`orderID`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_op_product` FOREIGN KEY (`productID`) REFERENCES `products` (`productID`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `fk_product_category` FOREIGN KEY (`categoryID`) REFERENCES `categories` (`categoryID`) ON DELETE RESTRICT ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
