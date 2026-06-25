import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, '..', 'data.json');

// Import the database module (singleton)
const { default: Database } = await import('../src/db.js');

describe('Database', () => {
  beforeEach(() => {
    // Reset data file before each test
    fs.writeFileSync(DATA_PATH, JSON.stringify({ todos: [] }));
  });

  describe('getAllTodos', () => {
    it('should return an empty array when no todos exist', () => {
      const todos = Database.getAllTodos();
      expect(todos).toEqual([]);
    });

    it('should return todos sorted by created_at descending', () => {
      // Manually write todos with known timestamps to avoid timing issues
      const data = {
        todos: [
          { id: '1', title: 'First todo', completed: false, created_at: '2024-01-01T00:00:00.000Z' },
          { id: '2', title: 'Second todo', completed: false, created_at: '2024-01-02T00:00:00.000Z' },
          { id: '3', title: 'Third todo', completed: false, created_at: '2024-01-03T00:00:00.000Z' },
        ],
      };
      fs.writeFileSync(DATA_PATH, JSON.stringify(data));

      const todos = Database.getAllTodos();
      expect(todos).toHaveLength(3);
      expect(todos[0].title).toBe('Third todo');
      expect(todos[1].title).toBe('Second todo');
      expect(todos[2].title).toBe('First todo');
    });
  });

  describe('createTodo', () => {
    it('should create a new todo with correct properties', () => {
      const todo = Database.createTodo('Test todo');

      expect(todo).toHaveProperty('id');
      expect(todo.title).toBe('Test todo');
      expect(todo.completed).toBe(false);
      expect(todo).toHaveProperty('created_at');
    });

    it('should trim whitespace from title', () => {
      const todo = Database.createTodo('  Trimmed title  ');
      expect(todo.title).toBe('Trimmed title');
    });

    it('should persist the created todo', () => {
      Database.createTodo('Persisted todo');
      const todos = Database.getAllTodos();
      expect(todos).toHaveLength(1);
      expect(todos[0].title).toBe('Persisted todo');
    });

    it('should generate unique IDs for each todo', () => {
      const todo1 = Database.createTodo('Todo 1');
      const todo2 = Database.createTodo('Todo 2');
      expect(todo1.id).not.toBe(todo2.id);
    });

    it('should set completed to false by default', () => {
      const todo = Database.createTodo('New todo');
      expect(todo.completed).toBe(false);
    });

    it('should include a valid ISO date string in created_at', () => {
      const todo = Database.createTodo('Dated todo');
      const date = new Date(todo.created_at);
      expect(date.toISOString()).toBe(todo.created_at);
    });
  });

  describe('getTodoById', () => {
    it('should return a todo by its ID', () => {
      const created = Database.createTodo('Find me');
      const found = Database.getTodoById(created.id);
      expect(found).toEqual(created);
    });

    it('should return undefined for non-existent ID', () => {
      const found = Database.getTodoById('non-existent-id');
      expect(found).toBeUndefined();
    });

    it('should find the correct todo among multiple', () => {
      Database.createTodo('Todo A');
      const target = Database.createTodo('Todo B');
      Database.createTodo('Todo C');

      const found = Database.getTodoById(target.id);
      expect(found.title).toBe('Todo B');
    });
  });

  describe('updateTodo', () => {
    it('should update the completed status of a todo', () => {
      const created = Database.createTodo('Update me');
      const updated = Database.updateTodo(created.id, { completed: true });

      expect(updated.completed).toBe(true);
      expect(updated.title).toBe('Update me');
    });

    it('should persist the update', () => {
      const created = Database.createTodo('Persist update');
      Database.updateTodo(created.id, { completed: true });

      const found = Database.getTodoById(created.id);
      expect(found.completed).toBe(true);
    });

    it('should return null for non-existent ID', () => {
      const result = Database.updateTodo('non-existent-id', { completed: true });
      expect(result).toBeNull();
    });

    it('should only update specified fields', () => {
      const created = Database.createTodo('Partial update');
      const updated = Database.updateTodo(created.id, { completed: true });

      expect(updated.title).toBe('Partial update');
      expect(updated.id).toBe(created.id);
      expect(updated.created_at).toBe(created.created_at);
    });

    it('should toggle completed back to false', () => {
      const created = Database.createTodo('Toggle');
      Database.updateTodo(created.id, { completed: true });
      const toggled = Database.updateTodo(created.id, { completed: false });
      expect(toggled.completed).toBe(false);
    });
  });

  describe('deleteTodo', () => {
    it('should delete a todo and return true', () => {
      const created = Database.createTodo('Delete me');
      const result = Database.deleteTodo(created.id);

      expect(result).toBe(true);
    });

    it('should remove the todo from the list', () => {
      const created = Database.createTodo('Delete me');
      Database.deleteTodo(created.id);

      const todos = Database.getAllTodos();
      expect(todos).toHaveLength(0);
    });

    it('should return false for non-existent ID', () => {
      const result = Database.deleteTodo('non-existent-id');
      expect(result).toBe(false);
    });

    it('should not affect other todos when deleting', () => {
      const todo1 = Database.createTodo('Keep me');
      const todo2 = Database.createTodo('Delete me');

      Database.deleteTodo(todo2.id);

      const todos = Database.getAllTodos();
      expect(todos).toHaveLength(1);
      expect(todos[0].id).toBe(todo1.id);
    });
  });

  describe('read/write operations', () => {
    it('should handle corrupted data file gracefully', () => {
      fs.writeFileSync(DATA_PATH, 'invalid json{{{');

      const todos = Database.getAllTodos();
      expect(todos).toEqual([]);
    });

    it('should create data file if missing', () => {
      if (fs.existsSync(DATA_PATH)) {
        fs.unlinkSync(DATA_PATH);
      }
      Database.ensureFile();
      expect(fs.existsSync(DATA_PATH)).toBe(true);
    });
  });
});
