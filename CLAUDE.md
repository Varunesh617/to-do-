# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Full-stack todo list web application with:
- **Backend:** Node.js + Express + SQLite (REST API)
- **Frontend:** React + Vite
- **Database:** SQLite file stored at `backend/database.sqlite`

## Architecture

### Backend (`/backend`)
- Express server with RESTful API endpoints under `/api/todos`
- SQLite database with `todos` table (id, title, completed, created_at)
- CORS enabled for frontend communication
- Single file structure: `backend/src/index.js`

### Frontend (`/frontend`)
- React 18 with functional components and hooks
- Vite for development/build tooling
- Vite dev server proxies `/api` requests to backend on port 3001
- Main components in `frontend/src/App.jsx`
- Minimal CSS in `frontend/src/App.css`

### Data Flow
1. Frontend calls `/api/todos` endpoints
2. Backend handles database operations via `better-sqlite3`
3. Todos are stored persistently in `backend/database.sqlite`

## Common Development Commands

### Install dependencies
```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

### Run development servers
```bash
# Terminal 1: Start backend (port 3001)
cd backend && npm run dev

# Terminal 2: Start frontend (port 3000)
cd frontend && npm run dev
```
Then open http://localhost:3000 in your browser.

### Build for production
```bash
cd frontend && npm run build
```
Production build outputs to `frontend/dist/`.

### Run single test (placeholder)
The project is initialized without a test framework. Consider adding Jest/Vitest for future tests:
```bash
# TODO: Add test script to package.json when implementing tests
```

### Lint (placeholder)
No linter configured. Consider adding ESLint:
```bash
# TODO: Add ESLint configuration when needed
```

## Project Structure Notes

- Backend and frontend are separate with independent `package.json` files
- API is stateless REST, no authentication
- Database file is automatically created on first run
- No complex state management (uses React `useState` only)
- Two server ports: frontend (3000), backend (3001) - Vite proxy handles API routing

## Important Files

- `backend/src/index.js` - Entire backend logic (API routes, DB setup)
- `frontend/src/App.jsx` - Main React component with all UI logic
- `vite.config.js` - Proxy configuration for development
- `database.sqlite` - SQLite database (auto-generated)

## Extension Points

To add new features:
1. Add database column by modifying the CREATE TABLE in `backend/src/index.js`
2. Add new API endpoints in the Express app
3. Update frontend state and UI in `App.jsx` to call new endpoints
