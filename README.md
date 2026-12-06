# Campus Lost and Found Portal

## About the Project

The Campus Lost and Found Portal is a web application developed to help students report and find items that are lost or found within the university campus.

Instead of depending only on messages or word of mouth, students can use this platform to view reported items, search for specific belongings and submit claims for items they believe belong to them.

The project was developed as part of the Full Stack Development course at Sai University.

## Features

- User registration, login and logout
- Report lost and found items
- Browse available lost and found listings
- Search items using keywords
- Filter items by category, location and type
- Submit claims for found items
- User dashboard to view personal listings and claims
- Admin dashboard to review claims and update item statuses

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB Atlas
- MongoDB Node.js Driver

**Tools and Deployment**
- Visual Studio Code
- Git and GitHub
- Postman
- Render

## Project Structure

```text
CampusLostAndFound/
│
├── backend/
│   ├── server.js
│   ├── db.js
│   └── seed.js
│
├── css/
│   └── style.css
│
├── js/
│   ├── common.js
│   ├── home.js
│   ├── items.js
│   ├── auth.js
│   ├── dashboard.js
│   └── admin.js
│
├── index.html
├── lost-items.html
├── found-items.html
├── report.html
├── login.html
├── register.html
├── dashboard.html
├── admin.html
│
├── package.json
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/yoshithaag-cpu/CampusLostAndFound.git
```

### 2. Open the project folder

```bash
cd CampusLostAndFound
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure the database

Set the `MONGODB_URI` environment variable to your MongoDB connection string.

For local MongoDB, the application uses:

```text
mongodb://localhost:27017
```

For MongoDB Atlas, use your own connection string.

### 5. Add sample data

```bash
npm run seed
```

This creates the administrator account and inserts 10 sample item records.

### 6. Start the application

```bash
npm start
```

Open the following address in your browser:

```text
http://localhost:3000
```

## Admin Login

The sample administrator account created by the seed script is:

- Email: `admin@campus.edu`
- Password: `Admin@123`

Change the password before using the application in a shared environment.

## Database Collections

The application uses the `campusLostFound` database with the following collections:

- **users** – Stores registered user information and roles.
- **items** – Stores lost and found item reports.
- **claims** – Stores claims submitted by users.
- **sessions** – Stores login session information.

## Deployment

The application is deployed using Render, with MongoDB Atlas used for the hosted database.

**Live Website:** [Add your Render URL here]

## Future Improvements

- Email notifications for claim updates
- Direct image uploads
- Additional search filters
- Improved ownership verification
- More detailed admin reports

## Acknowledgement

GitHub Copilot was used for assistance with installation and setup. ChatGPT was used for CSS suggestions, explanations and troubleshooting during development.
