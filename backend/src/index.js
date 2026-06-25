import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import db from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;

const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',');

// Middleware
app.use(helmet());
app.use(cors({
  origin: ALLOWED_ORIGINS,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
}));
app.use(express.json({ limit: '16kb' }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
}));

// API Routes

// Get all todos
app.get('/api/todos', (req, res) => {
  try {
    const todos = db.getAllTodos();
    res.json(todos);
  } catch (error) {
    console.error('GET /api/todos error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new todo
app.post('/api/todos', (req, res) => {
  try {
    const { title } = req.body;
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' });
    }
    if (title.trim().length > 500) {
      return res.status(400).json({ error: 'Title must be 500 characters or fewer' });
    }
    const newTodo = db.createTodo(title);
    res.status(201).json(newTodo);
  } catch (error) {
    console.error('POST /api/todos error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Toggle todo completion
app.patch('/api/todos/:id', (req, res) => {
  try {
    const { id } = req.params;
    if (typeof req.body.completed === 'undefined') {
      return res.status(400).json({ error: '"completed" field is required' });
    }

    const existing = db.getTodoById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    const updated = db.updateTodo(id, { completed: Boolean(req.body.completed) });
    res.json(updated);
  } catch (error) {
    console.error('PATCH /api/todos/:id error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a todo
app.delete('/api/todos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const deleted = db.deleteTodo(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('DELETE /api/todos/:id error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Disable fingerprinting
app.disable('x-powered-by');

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  process.exit(0);
});
