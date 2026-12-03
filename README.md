# Ilyon Auth Template

Reusable authentication starter built with React, Vite, Tailwind CSS, Node.js, Express, and PostgreSQL.

## Features

- Email and password registration
- Email verification using OTP
- Login and session authentication
- Google authentication
- Google account linking
- PostgreSQL session storage
- Protected frontend routes
- API health checks

## Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- React Router
- Axios

### Backend

- Node.js
- Express
- PostgreSQL
- `pg`
- `express-session`
- `connect-pg-simple`
- Argon2
- Zod
- Google Auth Library
- Resend

## Project Structure

```text
.
├── client/
│   ├── src/
│   └── .env.example
├── server/
│   ├── src/
│   └── .env.example
├── .gitignore
└── README.md
```

## Requirements

- Node.js
- pnpm
- PostgreSQL database
- Google OAuth Client ID (optional)
- Resend API Key (for email verification)

## Installation

Install frontend dependencies:

```bash
cd client
pnpm install
```

Install backend dependencies:

```bash
cd ../server
pnpm install
```

## Environment Configuration

Copy the example files:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Configure the environment variables in both `.env` files.

Never commit real environment files or credentials.

## Development

Start the backend:

```bash
cd server
pnpm dev
```

Start the frontend in another terminal:

```bash
cd client
pnpm dev
```

## API Health Checks

```text
GET /api/health
GET /api/health/database
```

## Security

- Passwords are hashed using Argon2.
- Authentication uses server-side sessions.
- Session cookies are HTTP-only.
- Email verification uses time-limited OTP.
- Secrets are configured through environment variables.

## License

Private template. Licensing and redistribution terms are to be determined.
