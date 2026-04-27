# Expense Tracker App

A full-stack mobile application built with React Native (Expo), Node.js (Express), and MongoDB.

## Features
- User authentication (JWT login/register)
- Add, edit, delete expense records
- Dashboard with expense list and total amount
- Backend REST API using Express.js + MongoDB

## Prerequisites
- Node.js installed
- MongoDB installed locally or a MongoDB Atlas connection string
- Expo Go app on your physical device (or Android Studio / Xcode for emulator)

## Backend Setup

1. Open a terminal and navigate to the `backend` directory.
   ```bash
   cd backend
   ```
2. Install dependencies.
   ```bash
   npm install
   ```
3. Make sure your local MongoDB instance is running or edit the `MONGODB_URI` in `backend/.env`.
4. Start the server.
   ```bash
   node index.js
   ```
   The backend will run on `http://localhost:5000`.live link:- https://frontend-nine-sigma-80.vercel.app/

## Frontend Setup

1. Open a new terminal and navigate to the `frontend` directory.
   ```bash
   cd frontend
   ```
2. Open `frontend/src/config.js` and change `API_URL` to point to your backend. 
   - For Android Emulator: `http://10.0.2.2:5000/api`
   - For physical device (Expo Go): Replace with your computer's local IP address, e.g., `http://192.168.1.100:5000/api`
3. Install dependencies.
   ```bash
   npm install
   ```
4. Start the Expo development server.
   ```bash
   npx expo start
   ```
5. Scan the QR code with the Expo Go app on your physical device, or press `a` to run on Android Emulator.

## Project Structure
- `/backend`: Node.js, Express, MongoDB server.
  - `/models`: Mongoose schemas (User, Expense)
  - `/routes`: API endpoints (auth, expenses)
  - `/middleware`: JWT authentication middleware
- `/frontend`: React Native Expo app.
  - `/src/context`: React Context for state management (Auth, Expenses)
  - `/src/screens`: App screens (Login, Register, Dashboard, AddEditExpense)
