# VectorHire

AI-powered interview preparation platform with resume analysis, interview report generation, and tailored resume PDF export.

## What This Project Does

VectorHire helps a candidate:
- Create an account (email/password) or sign in with Google
- Upload a resume PDF
- Add self-description and target job description
- Generate a structured interview report using Grok AI
- View interview reports history
- Download a tailored resume PDF

## Project Evaluation

### Strengths
- End-to-end full-stack flow (auth -> file upload -> AI processing -> persistence -> UI)
- Practical auth implementation with both local login and Google login
- Clean module split in backend (routes/controllers/services/models)
- Useful, outcome-driven feature set suitable for SDE resume projects

### Areas To Improve Next
- Add automated tests (unit + integration)
- Improve API error handling and user-facing error states
- Add request validation middleware for all endpoints
- Add rate limiting and secure cookie options for production
- Add CI workflow (lint/build/test)

## Tech Stack

### Frontend
- React 19
- Vite
- React Router
- Axios
- Sass

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT + cookies auth
- Google Identity token verification (`google-auth-library`)
- Grok API for AI generation
- Puppeteer for PDF rendering
- Multer + pdf-parse for resume uploads

## Monorepo Structure

```text
VectorHire/
  Backend/
    src/
      config/
      controllers/
      middlewares/
      models/
      routes/
      services/
  Frontend/
    src/
      features/
        auth/
        interview/
```

## Setup

## 1) Clone and install

```bash
# from project root
cd Backend
npm install

cd ../Frontend
npm install
```

## 2) Configure backend environment

Create `Backend/.env`:

```dotenv
# Server
PORT=3000
CORS_ORIGIN=http://localhost:5173

# Database (MongoDB only)
DATABASE_URL=mongodb://127.0.0.1:27017/vectorhire

# Auth
NEXTAUTH_URL=http://localhost:5173
NEXTAUTH_SECRET=replace_with_a_long_random_secret

# Google OAuth
GOOGLE_CLIENT_ID=replace_with_google_client_id

# Grok
GROQ_API_KEY=replace_with_groq_or_xai_key
GROK_MODEL=grok-3-mini-beta
GROK_API_URL=https://api.x.ai/v1/chat/completions
```

Important:
- Backend uses Mongoose, so `DATABASE_URL` must start with `mongodb://` or `mongodb+srv://`.

## 3) Run the apps

Open two terminals:

```bash
# terminal 1
cd Backend
npm run dev
```

```bash
# terminal 2
cd Frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## Google OAuth Configuration (Current Flow)

This project uses Google Identity Services token flow from frontend and verifies token on backend.

In Google Cloud OAuth client settings:
- Authorized JavaScript origins:
  - `http://localhost:5173`
- Authorized redirect URIs:
  - Not required for the current token-based flow

## Core API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/google/client-id`
- `POST /api/auth/google`
- `GET /api/auth/logout`
- `GET /api/auth/get-me` (protected)

### Interview
- `POST /api/interview/` (protected, multipart resume upload)
- `GET /api/interview/` (protected)
- `GET /api/interview/report/:interviewId` (protected)
- `POST /api/interview/resume/pdf/:interviewReportId` (protected)

## Resume-Friendly Highlights

- Implemented dual auth strategy (JWT local auth + Google OAuth)
- Integrated LLM-based structured generation with schema validation
- Built PDF pipeline for both parsing uploaded resumes and generating downloadable output
- Designed protected routes and persistent session checks across frontend/backend

## License

MIT (or update this section as needed)
