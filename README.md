RoommateFinder 🏠

RoommateFinder is a web-based platform designed to help users find compatible roommates and shared accommodations easily. The platform allows users to create profiles, search for roommates based on preferences, and connect securely.

🚀 Features
👤 User Registration & Login
🏠 Create Roommate/Room Listings
🔍 Search & Filter Roommates
📍 Location-Based Search
💬 Contact / Connect with Users
📱 Responsive Design
🔐 Secure Authentication
🗄️ Database Integration
🛠️ Technologies Used


Frontend
HTML5
CSS3
JavaScript
Bootstrap
Backend
PHP
Database
MySQL
Server
XAMPP / Apache
📂 Project Structure
RoommateFinder/
│
├── index.php
├── login.php
├── register.php
├── dashboard.php
├── search.php
├── profile.php
├── db.php
│
├── assets/
│   ├── css/
│   ├── js/
│   └── images/
│
├── includes/
│   ├── navbar.php
│   └── footer.php
│
└── database/
    └── roommatefinder.sql
⚙️ Installation Guide
1️⃣ Clone the Repository
git clone https://github.com/your-username/RoommateFinder.git
2️⃣ Move Project Folder

Copy the project folder into:

C:\xampp\htdocs\
3️⃣ Start XAMPP

Start:

Apache
MySQL
4️⃣ Create Database

Open:

http://localhost/phpmyadmin

Create database:

roommatefinder_db
5️⃣ Import SQL File

Import:

roommatefinder.sql
6️⃣ Configure Database Connection

Update db.php:

$conn = new mysqli("localhost", "root", "", "roommatefinder_db");
7️⃣ Run the Project

Open in browser:

http://localhost/RoommateFinder
🗄️ Database Tables
Users Table
id
name
email
password
phone
city
Listings Table
id
user_id
rent
location
room_type
description
Messages Table
id
sender_id
receiver_id
message
🔐 Authentication
Secure Login System
Session Management
Logout Functionality
📸 Main Modules
🏠 Home Page

Displays featured listings and roommate recommendations.

👤 User Dashboard

Manage profile, listings, and messages.

🔍 Search System

Filter roommates by:

Budget
Location
Gender Preference
Lifestyle
💬 Messaging System

Users can connect and chat securely.

📱 Responsive Design

The website is fully responsive and works on:

Desktop
Tablet
Mobile Devices
🚀 Future Improvements
AI-based roommate matching
Real-time chat system
Google Maps integration
Email notifications
Profile verification
🧠 Learning Outcomes

This project helped in understanding:

Full-stack web development
CRUD operations
Database relationships
Authentication systems
Responsive UI design
Backend integration with PHP & MySQL
👨‍💻 Developed By

Rohan Vyavahare
B.Tech Student | Web Developer

📄 License

This project is for educational purposes only.