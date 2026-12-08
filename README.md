# Uber Clone — Full-Stack MERN Ride-Booking MVP

A full-stack ride-hailing web application built with MongoDB, Express, React, and Node.js featuring role-based authentication and an atomic ride lifecycle state machine.

## Features
- **Role-Based Authentication:** Separate signup, login, and protected dashboards for Passengers (`user`) and Drivers (`driver`) using JWT and bcrypt.
- **Atomic Ride Lifecycle:** End-to-end trip state transitions (`pending` → `accepted` → `ongoing` → `completed` / `cancelled`) preventing race conditions.
- **Live Dashboards:** Passenger ride booking, active trip tracking, cancellation, and trip history; Driver live request queue and trip status controls.

## Tech Stack
- **Frontend:** React (Vite), React Router, Axios
- **Backend:** Node.js, Express, Mongoose, MongoDB, JWT, bcrypt, CORS

## Local Setup
1. Install dependencies in both `backend` and `frontend` (`npm install`).
2. Create `backend/.env` with `PORT=5000`, `MONGO_URI=<your_mongodb_uri>`, and `JWT_SECRET=<your_secret>`.
3. Start the backend (`node server.js`) and frontend (`npm run dev`).