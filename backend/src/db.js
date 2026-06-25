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
    try {
      if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify({ todos: [] }));
      }
    } catch (error) {
      throw new Error(`Failed to initialize data file at ${DB_PATH}: ${error.message}`);
    }
  }

  read() {
    try {
      const content = fs.readFileSync(DB_PATH, 'utf-8');
      const data = JSON.parse(content);
      if (!data || !Array.isArray(data.todos)) {
        throw new Error('Invalid data format: expected { todos: [] }');
      }
      return data;
    } catch (error) {
      if (error.code === 'ENOENT') {
        this.ensureFile();
        return { todos: [] };
      }
      throw new Error(`Failed to read data file: ${error.message}`);
    }
  }

  write(data) {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    } catch (error) {
      throw new Error(`Failed to write data file: ${error.message}`);
    }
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
