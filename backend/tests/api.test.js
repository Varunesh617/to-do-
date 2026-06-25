import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, '..', 'data.json');

// Set test environment
process.env.NODE_ENV = 'test';

// Import app after setting env
const { default: app } = await import('../src/index.js');

describe('API Routes', () => {
  beforeEach(() => {
    // Reset data file before each test
    fs.writeFileSync(DATA_PATH, JSON.stringify({ todos: [] }));
  });

  describe('GET /api/todos', () => {
    it('should return an empty array initially', async () => {
      const res = await request(app).get('/api/todos');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('should return all todos', async () => {
      // Create a todo first
      await request(app)
        .post('/api/todos')
        .send({ title: 'Test todo' });

      const res = await request(app).get('/api/todos');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].title).toBe('Test todo');
    });
  });

  describe('POST /api/todos', () => {
    it('should create a new todo', async () => {
      const res = await request(app)
        .post('/api/todos')
        .send({ title: 'New todo' });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe('New todo');
      expect(res.body.completed).toBe(false);
      expect(res.body).toHaveProperty('id');
      expect(res.body).toHaveProperty('created_at');
    });

    it('should return 400 when title is missing', async () => {
      const res = await request(app)
        .post('/api/todos')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Title is required');
    });

    it('should return 400 when title is empty string', async () => {
      const res = await request(app)
        .post('/api/todos')
        .send({ title: '' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Title is required');
    });

    it('should return 400 when title is whitespace only', async () => {
      const res = await request(app)
        .post('/api/todos')
        .send({ title: '   ' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Title is required');
    });
  });

  describe('PATCH /api/todos/:id', () => {
    it('should toggle todo completion', async () => {
      const createRes = await request(app)
        .post('/api/todos')
        .send({ title: 'Toggle me' });

      const todoId = createRes.body.id;

      const res = await request(app)
        .patch(`/api/todos/${todoId}`)
        .send({ completed: true });

      expect(res.status).toBe(200);
      expect(res.body.completed).toBe(true);
      expect(res.body.title).toBe('Toggle me');
    });

    it('should return 404 for non-existent todo', async () => {
      const res = await request(app)
        .patch('/api/todos/non-existent-id')
        .send({ completed: true });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Todo not found');
    });

    it('should coerce completed to boolean', async () => {
      const createRes = await request(app)
        .post('/api/todos')
        .send({ title: 'Boolean test' });

      const todoId = createRes.body.id;

      const res = await request(app)
        .patch(`/api/todos/${todoId}`)
        .send({ completed: 1 });

      expect(res.status).toBe(200);
      expect(res.body.completed).toBe(true);
    });
  });

  describe('DELETE /api/todos/:id', () => {
    it('should delete a todo and return 204', async () => {
      const createRes = await request(app)
        .post('/api/todos')
        .send({ title: 'Delete me' });

      const todoId = createRes.body.id;

      const res = await request(app).delete(`/api/todos/${todoId}`);
      expect(res.status).toBe(204);
    });

    it('should actually remove the todo', async () => {
      const createRes = await request(app)
        .post('/api/todos')
        .send({ title: 'Delete me' });

      const todoId = createRes.body.id;
      await request(app).delete(`/api/todos/${todoId}`);

      const getRes = await request(app).get('/api/todos');
      expect(getRes.body).toHaveLength(0);
    });

    it('should return 404 for non-existent todo', async () => {
      const res = await request(app).delete('/api/todos/non-existent-id');
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Todo not found');
    });
  });
});
