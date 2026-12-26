Seller Panel: Book Selling (Midterm Project)

A complete panel for a book seller, built with Node.js, Express, MongoDB (Mongoose), JWT and Multer. The frontend uses plain HTML, CSS and JavaScript.

Features
Seller registration and login
Add, edit and delete books
Upload book pictures
Book condition (New, Like New, Good, Fair)
Manage book stock (+ / - buttons)
View orders and change their status
How to Run
Start MongoDB (or put a MongoDB Atlas link in .env)
Run npm install
Copy .env.example and name the copy .env
Run npm run seed (optional: demo data, login demo@seller.com / 123456)
Run npm start
Open in the browser: http://localhost:5000
Database Setup (MongoDB)

The project needs a running MongoDB database. Choose ONE of the two options below.

Option 1: MongoDB Atlas (cloud, free, no installation)
Create a free account at https://www.mongodb.com/atlas
Click Create a deployment, choose the M0 (Free) plan and pick any region.
Open Database Access and create a database user. Note down the username and password.
Open Network Access, click Add IP Address and choose Allow access from anywhere.
Open Database, click Connect, choose Drivers and copy the connection string. It looks like this: mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/
Open the .env file in the project and set MONGO_URI. Replace <password> with your real password and add the database name at the end:
MONGO_URI=mongodb+srv://username:yourpassword@cluster0.xxxxx.mongodb.net/book_seller_panel

Tip: use a password with only letters and numbers, because special characters like @ or # can break the link.

Option 2: MongoDB on your own computer
Download and install MongoDB Community Server from https://www.mongodb.com/try/download/community
On Windows, the installer runs MongoDB as a service, so it starts automatically. On Mac/Linux, start it with mongod (or brew services start mongodb-community on Mac).
Keep the default value in .env:
MONGO_URI=mongodb://127.0.0.1:27017/book_seller_panel
Check that it works

Run npm start. If the terminal shows MongoDB connected, the database is ready. If it shows DB error, check the MONGO_URI in .env (for Atlas also check the password and Network Access).
