# Secure Login App

A production-oriented secure authentication application built with React, Vite, Express.js, Prisma, and PostgreSQL. The application includes user registration, login, protected dashboard access, secure sessions with HTTP-only cookies, password change, and optional two-factor authentication.

## Tech Stack

- Frontend: React + Vite + React Router + Axios
- Backend: Node.js + Express.js
- Database: PostgreSQL + Prisma ORM
- Security: bcryptjs, Helmet, CORS, session cookies, validation, rate limiting
- Authentication: server-side sessions, protected routes, 2FA with TOTP

## Project Structure

```text
secure-login-app/
├── client/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── prisma/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── .gitignore
├── README.md
└── package-lock.json (optional root lock)
```

## Installation

1. In the root project folder run:

```bash
cd secure-login-app
```

2. Install frontend dependencies:

```bash
cd client && npm install
```

3. Install backend dependencies:

```bash
cd ../server && npm install
```

## PostgreSQL Setup

1. Install PostgreSQL locally or use a managed PostgreSQL database.
2. Create a database named `secure_login_app`.
3. Set the `DATABASE_URL` in the backend `.env` file using the format below:

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/secure_login_app?schema=public"
```

> Replace the username, password, host, and database name with your own PostgreSQL details.

## Environment Variables

Create a file named `.env` inside the `server` folder using the sample below:

```bash
cp .env.example .env
```

Contents:

```env
PORT=5000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/secure_login_app?schema=public"
SESSION_SECRET=replace_with_a_long_random_secret_value
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

## Prisma Migration Commands

From the `server` directory:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

## Running the App

Frontend:

```bash
cd client
npm run dev
```

Backend:

```bash
cd server
npm run dev
```

The frontend runs at `http://localhost:5173` and the backend at `http://localhost:5000`.

## API Endpoints

### Auth Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/change-password`
- `POST /api/auth/2fa/enable`
- `POST /api/auth/2fa/verify`
- `POST /api/auth/2fa/disable`

### Health Route

- `GET /api/health`

## Security Features

- Password hashing with bcryptjs
- HTTP-only secure session cookies
- Protected authentication middleware
- Helmet security headers
- CORS configuration for localhost frontend/backend communication
- Express rate limiting on auth endpoints
- Backend validation using Zod
- Prisma parameterized queries for SQL injection protections
- No password or hash returned to frontend
- No tokens stored in localStorage

## Testing Instructions

1. Start PostgreSQL and ensure the `DATABASE_URL` is valid.
2. Run Prisma migration.
3. Start backend and frontend.
4. Test registration, login, dashboard access, password change, logout, and 2FA enablement.

## Production Notes

- Use a strong `SESSION_SECRET` value in production.
- Use `NODE_ENV=production` and `secure: true` cookies in HTTPS.
- Store PostgreSQL credentials in a secure secret manager.
- Use an external managed database and reverse proxy for production deployment.

## Important Note

This project is fully wired for a real Express + Prisma + PostgreSQL authentication flow. The database connection string must be configured before the app can persist users. The frontend and backend are connected through the configured API base URL and cookies.
