import request from 'supertest';
import app from '../src/app.js';
import { createItem, getAllItems, deleteItem } from '../src/db.js';

describe('Items API', () => {
  // Clean up before and after tests
  beforeEach(() => {
    // Clear all items
    const items = getAllItems();
    for (const item of items) {
      deleteItem(item.id);
    }
  });

  afterAll(() => {
    // Clean up
    const items = getAllItems();
    for (const item of items) {
      deleteItem(item.id);
    }
  });

  describe('GET /health', () => {
    test('returns health status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.timestamp).toBeDefined();
      expect(res.body.uptime).toBeDefined();
    });
  });

  describe('GET /items', () => {
    test('returns empty array initially', async () => {
      const res = await request(app).get('/items');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    test('returns created items', async () => {
      await request(app).post('/items').send({ title: 'Test item' });
      await request(app).post('/items').send({ title: 'Another item' });

      const res = await request(app).get('/items');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].title).toBe('Another item'); // Most recent first
      expect(res.body[1].title).toBe('Test item');
    });
  });

  describe('POST /items', () => {
    test('creates a new item', async () => {
      const res = await request(app)
        .post('/items')
        .send({ title: 'New item', description: 'Test description' });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.title).toBe('New item');
      expect(res.body.description).toBe('Test description');
      expect(res.body.completed).toBe(0);
    });

    test('requires title', async () => {
      const res = await request(app)
        .post('/items')
        .send({ description: 'No title' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Title is required');
    });

    test('rejects empty title', async () => {
      const res = await request(app)
        .post('/items')
        .send({ title: '   ' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Title is required');
    });

    test('trims title whitespace', async () => {
      const res = await request(app)
        .post('/items')
        .send({ title: '  Trimmed  ' });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe('Trimmed');
    });
  });

  describe('GET /items/:id', () => {
    test('returns item by id', async () => {
      const created = await request(app)
        .post('/items')
        .send({ title: 'Find me' });

      const res = await request(app).get(`/items/${created.body.id}`);
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Find me');
    });

    test('returns 404 for non-existent item', async () => {
      const res = await request(app).get('/items/999999');
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Item not found');
    });

    test('returns 400 for invalid id', async () => {
      const res = await request(app).get('/items/abc');
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Invalid ID');
    });
  });

  describe('PUT /items/:id', () => {
    test('updates item title', async () => {
      const created = await request(app)
        .post('/items')
        .send({ title: 'Original' });

      const res = await request(app)
        .put(`/items/${created.body.id}`)
        .send({ title: 'Updated' });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated');
    });

    test('updates completed status', async () => {
      const created = await request(app)
        .post('/items')
        .send({ title: 'Toggle me' });

      const res = await request(app)
        .put(`/items/${created.body.id}`)
        .send({ completed: true });

      expect(res.status).toBe(200);
      expect(res.body.completed).toBe(1);
    });

    test('returns 404 for non-existent item', async () => {
      const res = await request(app)
        .put('/items/999999')
        .send({ title: 'Updated' });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Item not found');
    });

    test('returns 400 for invalid id', async () => {
      const res = await request(app)
        .put('/items/abc')
        .send({ title: 'Updated' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Invalid ID');
    });
  });

  describe('DELETE /items/:id', () => {
    test('deletes an item', async () => {
      const created = await request(app)
        .post('/items')
        .send({ title: 'Delete me' });

      const res = await request(app).delete(`/items/${created.body.id}`);
      expect(res.status).toBe(204);

      const getRes = await request(app).get(`/items/${created.body.id}`);
      expect(getRes.status).toBe(404);
    });

    test('returns 404 for non-existent item', async () => {
      const res = await request(app).delete('/items/999999');
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Item not found');
    });

    test('returns 400 for invalid id', async () => {
      const res = await request(app).delete('/items/abc');
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Invalid ID');
    });
  });