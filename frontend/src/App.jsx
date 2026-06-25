import { useState, useEffect } from 'react';
import './App.css';

// API base URL: use environment variable in production, empty for dev proxy
const API_BASE = import.meta.env.VITE_API_URL || '';

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const parseErrorResponse = async (response, fallbackMessage) => {
    try {
      const body = await response.json();
      return body.error || fallbackMessage;
    } catch {
      return fallbackMessage;
    }
  };

  const showError = (message) => {
    setError(message);
    setTimeout(() => setError(null), 5000);
  };

  // Fetch todos on mount
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/todos`);
      if (!response.ok) {
        const message = await parseErrorResponse(response, 'Failed to fetch todos');
        throw new Error(message);
      }
      const data = await response.json();
      setTodos(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;

    try {
      const response = await fetch(`${API_BASE}/api/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTodoTitle.trim() }),
      });
      if (!response.ok) {
        const message = await parseErrorResponse(response, 'Failed to add todo');
        throw new Error(message);
      }
      const newTodo = await response.json();
      setTodos([newTodo, ...todos]);
      setNewTodoTitle('');
    } catch (err) {
      showError(err.message);
    }
  };

  const toggleTodo = async (id, completed) => {
    try {
      const response = await fetch(`${API_BASE}/api/todos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed }),
      });
      if (!response.ok) {
        const message = await parseErrorResponse(response, 'Failed to update todo');
        throw new Error(message);
      }
      const updatedTodo = await response.json();
      setTodos(todos.map(todo => todo.id === id ? updatedTodo : todo));
    } catch (err) {
      showError(err.message);
    }
  };

  const deleteTodo = async (id) => {
    if (!window.confirm('Delete this todo?')) return;

    try {
      const response = await fetch(`${API_BASE}/api/todos/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const message = await parseErrorResponse(response, 'Failed to delete todo');
        throw new Error(message);
      }
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (err) {
      showError(err.message);
    }
  };

  const completedCount = todos.filter(t => t.completed).length;
  const totalCount = todos.length;

  return (
    <div className="app">
      <header className="header">
        <h1>Todo List</h1>
        <p className="stats">{completedCount} of {totalCount} completed</p>
      </header>

      <form onSubmit={addTodo} className="add-form">
        <input
          type="text"
          value={newTodoTitle}
          onChange={(e) => setNewTodoTitle(e.target.value)}
          placeholder="Add a new todo..."
          className="todo-input"
        />
        <button type="submit" className="add-button">Add</button>
      </form>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="todo-list">
          {todos.length === 0 ? (
            <div className="empty">No todos yet. Add one above!</div>
          ) : (
            todos.map(todo => (
              <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id, todo.completed)}
                  className="todo-checkbox"
                />
                <span className="todo-title">{todo.title}</span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="delete-button"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default App;
