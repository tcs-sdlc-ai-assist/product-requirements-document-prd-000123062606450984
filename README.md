# Margin Reading Tracker

A privacy-first, single-player reading tracker that helps you manage your reading list, track progress, and capture margin notes — all without sending your data to the cloud.

## Tech Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 18 + TypeScript, Vite, Tailwind CSS |
| Backend  | Python 3.12, FastAPI, SQLAlchemy 2.0 (async) |
| Database | SQLite (via aiosqlite)              |
| Deploy   | Docker / docker-compose             |

## Prerequisites

- **Node.js** 20+
- **Python** 3.12+

## Getting Started

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server will be available at `http://localhost:5173`.

### Docker (both services)

```bash
docker-compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`

## Project Structure

```
code/
├── backend/          # FastAPI application
├── frontend/         # Vite + React + TypeScript SPA
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Environment Variables

Each tier documents its own variables in a `.env.example` file:

- `backend/.env.example` — database URL, allowed origins, JWT secret
- `frontend/.env.example` — API base URL (`VITE_API_URL`)

## License

This project is **private and proprietary**. All rights reserved.
