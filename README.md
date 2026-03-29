# Todo List Web App

A simple full-stack todo list application with React frontend and Express/Node.js backend.

## Features

- Create, toggle, and delete todos
- Persistent storage with SQLite
- Real-time count of completed items
- Responsive design

## Quick Start

### 1. Install dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Run development servers

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```
Server starts at http://localhost:3001

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```
App runs at http://localhost:3000

### 3. Open in browser

Navigate to http://localhost:3000

## Tech Stack

- **Frontend:** React 18 + Vite
- **Backend:** Node.js + Express
- **Database:** SQLite (better-sqlite3)
- **Styling:** Plain CSS

## Production Build

```bash
cd frontend
npm run build
```

Build output: `frontend/dist/`

## API Endpoints

| Method | Endpoint     | Description            |
|--------|--------------|------------------------|
| GET    | /api/todos   | Get all todos          |
| POST   | /api/todos   | Create new todo        |
| PATCH  | /api/todos/:id | Toggle completion  |
| DELETE | /api/todos/:id | Delete todo         |

## License

MIT
