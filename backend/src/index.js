import express from 'express';
import cors from 'cors';
import db from './db.js';
import { asyncHandler, requireTodo } from './middleware.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes

app.get('/api/todos', asyncHandler((req, res) => {
  res.json(db.getAllTodos());
}));

app.post('/api/todos', asyncHandler((req, res) => {
  const { title } = req.body;
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }
  res.status(201).json(db.createTodo(title));
}));

app.patch('/api/todos/:id', asyncHandler((req, res) => {
  const existing = requireTodo(req, res);
  if (!existing) return;

  const { completed } = req.body;
  res.json(db.updateTodo(req.params.id, { completed: Boolean(completed) }));
}));

app.delete('/api/todos/:id', asyncHandler((req, res) => {
  const existing = requireTodo(req, res);
  if (!existing) return;

  db.deleteTodo(req.params.id);
  res.status(204).send();
}));

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  process.exit(0);
});
