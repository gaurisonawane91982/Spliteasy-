# SplitEasy – Expense Sharing Application

SplitEasy is a MERN stack expense-sharing application that helps groups manage shared expenses. Users can add people, record expenses, and track how much each person has paid.

## Features

- Add people to a group.
- Add shared expenses.
- View expense history.
- Calculate equal expense shares and balances.
- Store people and expenses in MongoDB.
- Data persists after refreshing the application.
- REST API for managing people and expenses.

## Technologies Used

**Frontend**
- React.js
- Vite
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

## Project Structure

```text
spliteasy/
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/gaurisonawane91982/Spliteasy-.git
cd Spliteasy-
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
node server.js
```

The backend runs on port 5000.

### 3. Set up the frontend

Open a new terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/people` | Get all people |
| POST | `/api/people` | Add a person |
| DELETE | `/api/people/:id` | Delete a person |
| GET | `/api/expenses` | Get all expenses |
| POST | `/api/expenses` | Add an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

## Environment Variables

The backend requires a MongoDB Atlas connection string stored in `server/.env`.

Never upload your actual `.env` file or database password to GitHub.

## Author

Developed as part of the CodGen MERN Stack Internship – Week 2 Project.