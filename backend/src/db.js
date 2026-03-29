import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', 'data.json');

class Database {
  constructor() {
    this.ensureFile();
  }

  ensureFile() {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify({ todos: [] }));
    }
  }

  read() {
    try {
      const content = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      return { todos: [] };
    }
  }

  write(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  }

  getAllTodos() {
    const data = this.read();
    return data.todos.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  getTodoById(id) {
    const todos = this.read().todos;
    return todos.find(todo => todo.id === id);
  }

  createTodo(title) {
    const data = this.read();
    const newTodo = {
      id: crypto.randomUUID(),
      title: title.trim(),
      completed: false,
      created_at: new Date().toISOString()
    };
    data.todos.push(newTodo);
    this.write(data);
    return newTodo;
  }

  updateTodo(id, updates) {
    const data = this.read();
    const index = data.todos.findIndex(todo => todo.id === id);
    if (index === -1) return null;

    data.todos[index] = { ...data.todos[index], ...updates };
    this.write(data);
    return data.todos[index];
  }

  deleteTodo(id) {
    const data = this.read();
    const initialLength = data.todos.length;
    data.todos = data.todos.filter(todo => todo.id !== id);
    this.write(data);
    return data.todos.length < initialLength;
  }
}

export default new Database();
