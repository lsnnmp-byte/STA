import { describe, it, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { getAllItems, deleteItem, closeDb } from '../src/db.js';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sta-test-'));
const dbPath = path.join(tmpDir, 'test.db');
const app = createApp({ dbPath, silent: true });

function clearItems() {
  for (const item of getAllItems()) {
    deleteItem(item.id);
  }
}

describe('Items API', () => {
  beforeEach(() => {
    clearItems();
  });

  after(() => {
    clearItems();
    closeDb();
    for (const file of [dbPath, `${dbPath}-wal`, `${dbPath}-shm`]) {
      try {
        fs.unlinkSync(file);
      } catch {
        // ignore
      }
    }
    try {
      fs.rmdirSync(tmpDir);
    } catch {
      // ignore
    }
  });

  describe('GET /health', () => {
    it('returns health status', async () => {
      const res = await request(app).get('/health');
      assert.equal(res.status, 200);
      assert.equal(res.body.status, 'ok');
      assert.ok(res.body.timestamp);
      assert.notEqual(res.body.uptime, undefined);
    });
  });

  describe('GET /items', () => {
    it('returns empty array initially', async () => {
      const res = await request(app).get('/items');
      assert.equal(res.status, 200);
      assert.deepStrictEqual(res.body, []);
    });

    it('returns created items', async () => {
      await request(app).post('/items').send({ title: 'Test item' });
      await request(app).post('/items').send({ title: 'Another item' });

      const res = await request(app).get('/items');
      assert.equal(res.status, 200);
      assert.equal(res.body.length, 2);
      assert.equal(res.body[0].title, 'Another item'); // Most recent first
      assert.equal(res.body[1].title, 'Test item');
    });
  });

  describe('POST /items', () => {
    it('creates a new item', async () => {
      const res = await request(app)
        .post('/items')
        .send({ title: 'New item', description: 'Test description' });

      assert.equal(res.status, 201);
      assert.ok(res.body.id);
      assert.equal(res.body.title, 'New item');
      assert.equal(res.body.description, 'Test description');
      assert.equal(res.body.completed, 0);
    });

    it('requires title', async () => {
      const res = await request(app)
        .post('/items')
        .send({ description: 'No title' });

      assert.equal(res.status, 400);
      assert.equal(res.body.error, 'Title is required');
    });

    it('rejects empty title', async () => {
      const res = await request(app)
        .post('/items')
        .send({ title: '   ' });

      assert.equal(res.status, 400);
      assert.equal(res.body.error, 'Title is required');
    });

    it('trims title whitespace', async () => {
      const res = await request(app)
        .post('/items')
        .send({ title: '  Trimmed  ' });

      assert.equal(res.status, 201);
      assert.equal(res.body.title, 'Trimmed');
    });
  });

  describe('GET /items/:id', () => {
    it('returns item by id', async () => {
      const created = await request(app)
        .post('/items')
        .send({ title: 'Find me' });

      const res = await request(app).get(`/items/${created.body.id}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.title, 'Find me');
    });

    it('returns 404 for non-existent item', async () => {
      const res = await request(app).get('/items/999999');
      assert.equal(res.status, 404);
      assert.equal(res.body.error, 'Item not found');
    });

    it('returns 400 for invalid id', async () => {
      const res = await request(app).get('/items/abc');
      assert.equal(res.status, 400);
      assert.equal(res.body.error, 'Invalid ID');
    });
  });

  describe('PUT /items/:id', () => {
    it('updates item title', async () => {
      const created = await request(app)
        .post('/items')
        .send({ title: 'Original' });

      const res = await request(app)
        .put(`/items/${created.body.id}`)
        .send({ title: 'Updated' });

      assert.equal(res.status, 200);
      assert.equal(res.body.title, 'Updated');
    });

    it('updates completed status', async () => {
      const created = await request(app)
        .post('/items')
        .send({ title: 'Toggle me' });

      const res = await request(app)
        .put(`/items/${created.body.id}`)
        .send({ completed: true });

      assert.equal(res.status, 200);
      assert.equal(res.body.completed, 1);
    });

    it('returns 404 for non-existent item', async () => {
      const res = await request(app)
        .put('/items/999999')
        .send({ title: 'Updated' });

      assert.equal(res.status, 404);
      assert.equal(res.body.error, 'Item not found');
    });

    it('returns 400 for invalid id', async () => {
      const res = await request(app)
        .put('/items/abc')
        .send({ title: 'Updated' });

      assert.equal(res.status, 400);
      assert.equal(res.body.error, 'Invalid ID');
    });
  });

  describe('DELETE /items/:id', () => {
    it('deletes an item', async () => {
      const created = await request(app)
        .post('/items')
        .send({ title: 'Delete me' });

      const res = await request(app).delete(`/items/${created.body.id}`);
      assert.equal(res.status, 204);

      const getRes = await request(app).get(`/items/${created.body.id}`);
      assert.equal(getRes.status, 404);
    });

    it('returns 404 for non-existent item', async () => {
      const res = await request(app).delete('/items/999999');
      assert.equal(res.status, 404);
      assert.equal(res.body.error, 'Item not found');
    });

    it('returns 400 for invalid id', async () => {
      const res = await request(app).delete('/items/abc');
      assert.equal(res.status, 400);
      assert.equal(res.body.error, 'Invalid ID');
    });
  });
});