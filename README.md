# MediMate – Family Medicine Reminder

A MERN capstone starter with authentication, patient/caregiver roles, medicine schedules, dose logs, stock tracking, refill alerts, and weekly adherence summaries.

## Stack
- Backend: Node.js, Express, MongoDB, Mongoose, dotenv, bcryptjs, jsonwebtoken
- Frontend: React (Vite), React Router, Fetch API, Context API

## Requirements
- Node.js 18+
- MongoDB Atlas connection string or local MongoDB

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Add your MongoDB URI and JWT secrets to .env
npm install
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Frontend
Open another terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs at the URL printed by Vite (normally `http://localhost:5173`).

## Demo flow
1. Register a user as `patient`.
2. Sign in.
3. Add a family member and add medicines for that member.
4. Open Today's Schedule and mark a dose as taken.
5. Stock decreases once for that scheduled dose. Refill Alerts shows medicines with estimated stock of 3 days or less.
6. A caregiver can register as `caregiver`, then the patient can link the caregiver by adding the caregiver's email in Family Members. Caregiver access is read-only.

## Important implementation notes
- Access tokens are short-lived; refresh tokens are stored as hashed values in the User document and sent in an HTTP-only cookie.
- For a production deployment, use HTTPS, a strong secret manager, rate limiting, email verification, audit logs, backups, and a proper refresh-token rotation/revocation strategy.
- This is an educational reminder and inventory tracker, not a medical device. It does not prescribe medicines or validate clinical dosage. Confirm medicine instructions with a qualified healthcare professional.
- The weekly adherence percentage is calculated from scheduled dose logs created by the app. Missed doses are not silently marked as taken.

## Main API routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET/POST /api/members`
- `POST /api/members/link-caregiver`
- `GET/POST /api/medicines`
- `GET /api/doses/today`
- `PATCH /api/doses/:id/taken`
- `GET /api/reports/weekly`
- `GET /api/reports/refills`

## Project structure
```text
MediMate/
  backend/
    src/
      config/
      middleware/
      models/
      routes/
      utils/
      server.js
  frontend/
    src/
      components/
      context/
      pages/
      App.jsx
      main.jsx
      styles.css
```
