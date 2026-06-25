import db from './db.js';

export function asyncHandler(fn) {
  return (req, res, next) => {
    try {
      fn(req, res, next);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };
}

export function requireTodo(req, res) {
  const { id } = req.params;
  const todo = db.getTodoById(id);
  if (!todo) {
    res.status(404).json({ error: 'Todo not found' });
    return null;
  }
  return todo;
}
