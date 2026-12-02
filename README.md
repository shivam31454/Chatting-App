# ChatKaro

Real-time MERN chat application with 1-on-1 messaging, group chats, online presence, typing indicators, browser notifications, and native file/media sharing.

## Project Structure

- `client/` — React (Create React App + Tailwind CSS + Socket.IO client)
- `server/` — Node.js / Express + MongoDB (Mongoose) + Socket.IO server

## Local Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```

2. Configure environment variables:
   - Copy `server/.env.example` to `server/.env` and fill in `MONGO_URL`, `JWT_SECRET`, `CLIENT_URL`, and `PORT`.
   - Copy `client/.env.example` to `client/.env` and set `REACT_APP_SERVER_PORT` (defaults to `http://localhost:5000` in development).

3. Run in development:
   - Backend: `cd server && npm run dev`
   - Frontend: `cd client && npm start`

## Deployment

### Option A: Single-Service Deployment (Render / Railway / VPS)
The Express server automatically serves `client/build` when `NODE_ENV=production` and `client/build/index.html` exists.

- **Build command:** `npm run install:all && npm run build`
- **Start command:** `npm start`
- **Environment variables:**
  - `NODE_ENV=production`
  - `MONGO_URL=<your MongoDB connection string>`
  - `JWT_SECRET=<strong random secret>`
  - `CLIENT_URL=<your deployed origin, or omit to allow *>`

### Option B: Split Deployment (Backend on Render/Railway + Frontend on Vercel/Netlify)
1. **Backend (`server/`):**
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Env vars: `PORT`, `MONGO_URL`, `JWT_SECRET`, `CLIENT_URL=https://your-frontend.vercel.app`
2. **Frontend (`client/`):**
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `build`
   - Env vars: `REACT_APP_SERVER_PORT=https://your-backend.onrender.com`
   - `client/vercel.json` is included for SPA route rewrites.
