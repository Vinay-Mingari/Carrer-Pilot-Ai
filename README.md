# CareerPilot AI

CareerPilot AI is a full-stack agentic internship CRM that helps students discover relevant internships, analyze skill gaps, tailor resumes, track applications, and visualize the automated career workflow.

## Features

- JWT authentication with protected routes
- PDF resume upload and profile extraction
- Replace-on-upload resume behavior with resume history
- Resume-driven internship discovery with curated and live listings
- Internship match scores and skill-gap analysis
- Explainable match scores with a visible breakdown for listed skills, role preferences, and location
- Per-job resume tailoring and PDF export
- Application tracker with milestone notifications
- Analytics dashboard and workflow-agent visualization
- In-memory storage with automatic demo data, plus MongoDB support
- Optional Ollama inference with deterministic offline fallbacks

Match scores are deterministic and inspectable: up to 80 points come from required-skill overlap, 10 from a matching role preference, and 10 from a matching location preference. When a role lists no required skills, its skill component uses a neutral 45-point baseline. The role detail page shows this breakdown alongside the matched and missing skills so candidates can judge the recommendation themselves.

## Tech Stack

### Frontend

- React 18
- Vite
- Tailwind CSS
- React Router
- TanStack React Query
- Zustand
- React Hook Form

### Backend

- Node.js ESM
- Express
- MongoDB/Mongoose or in-memory repository
- Multer and `pdf-parse`
- JWT and bcrypt
- Optional Ollama, Redis/BullMQ, and Playwright

## Project Structure

```text
Career Pilot PRJCT/
├── client/                 # React frontend
├── server/                 # Express backend
├── spec.md                 # Full product specification
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB only if you want persistent database mode
- Ollama only if you want local AI inference

## Memory Mode Setup

Memory mode requires no database configuration and automatically seeds a demo account.

Open one terminal for the backend:

```powershell
cd "C:\Users\minga\OneDrive\Desktop\Carrer Pilot PRJCT\server"
npm install
npm run dev
```

Open another terminal for the frontend:

```powershell
cd "C:\Users\minga\OneDrive\Desktop\Carrer Pilot PRJCT\client"
npm install
npm run dev
```

Then open:

- Frontend: http://localhost:5173
- API health: http://localhost:5000/api/health

Memory-mode demo account:

- Email: `demo@careerpilot.ai`
- Password: `Password@123`

## MongoDB Mode

Create `server/.env` and add at least:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/careerpilot
JWT_SECRET=replace-with-a-long-random-secret
SEED_SAMPLE_DATA=true
```

To seed a clean MongoDB demo account:

```powershell
cd "C:\Users\minga\OneDrive\Desktop\Carrer Pilot PRJCT\server"
npm install
node scripts/seedDemoData.js
npm run dev
```

MongoDB demo account:

- Email: `demo@careerpilot.ai`
- Password: `Demo@12345`

## Environment Variables

### Server

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Backend port |
| `CLIENT_URL` | `http://localhost:5173` | Primary CORS origin |
| `CLIENT_URLS` | Empty | Additional comma-separated CORS origins |
| `MONGODB_URI` | Empty | Enables MongoDB; empty enables memory mode |
| `JWT_SECRET` | Development-only secret | JWT signing secret |
| `JWT_EXPIRES_IN` | `7d` | JWT lifetime |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server URL |
| `OLLAMA_CHAT_MODEL` | `llama3.1:8b` | Chat model |
| `OLLAMA_EMBED_MODEL` | `nomic-embed-text` | Embedding model |
| `UPSTASH_REDIS_URL` | Empty | Optional BullMQ Redis connection |
| `SEED_SAMPLE_DATA` | `false` | Seeds data in MongoDB mode |
| `ENABLE_LIVE_DISCOVERY` | `true` | Set to `false` to disable live discovery |
| `NODE_ENV` | `development` | Runtime mode |

### Client

Create `client/.env` if you need a custom API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

## Production Build

Build the frontend:

```powershell
cd "C:\Users\minga\OneDrive\Desktop\Carrer Pilot PRJCT\client"
npm run build
```

Start the backend:

```powershell
cd "C:\Users\minga\OneDrive\Desktop\Carrer Pilot PRJCT\server"
npm start
```

## API Overview

All routes except authentication require `Authorization: Bearer <token>`.

| Area | Routes |
| --- | --- |
| Auth | `/api/auth/register`, `/api/auth/login`, `/api/auth/me` |
| Profile | `/api/profile`, `/api/profile/history`, `/api/profile/upload-resume`, `/api/profile/preferences` |
| Discovery | `/api/internships`, `/api/internships/sync` |
| Matches | `/api/matches` |
| Skill gaps | `/api/skill-gaps/:internshipId` |
| Materials | `/api/application-materials/:internshipId/prepare`, `/api/application-materials/:internshipId/pdf` |
| Applications | `/api/applications` |
| Notifications | `/api/notifications` |
| Analytics | `/api/analytics` |
| Health | `/api/health` |

## Push to GitHub

Run these commands from the project root:

```powershell
cd "C:\Users\minga\OneDrive\Desktop\Carrer Pilot PRJCT"

git init
git add .
git status
git commit -m "Initial commit: CareerPilot AI"
git branch -M main
git remote add origin https://github.com/<your-github-username>/<repository-name>.git
git push -u origin main
```

If the repository already has a GitHub remote:

```powershell
git remote -v
git add .
git commit -m "Add CareerPilot AI"
git push -u origin main
```

Before pushing, verify that secrets and dependencies are excluded:

```powershell
git status --short
git check-ignore -v server/.env client/.env server/node_modules client/node_modules
```

Never commit `.env` files or real JWT, MongoDB, Redis, or API credentials.
