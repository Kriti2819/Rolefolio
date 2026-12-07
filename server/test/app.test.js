import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import app from '../src/app.js';

test('GET /api/health returns the API health status', async () => {
  const response = await request(app).get('/api/health');

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});

test('unknown routes return a consistent 404 response', async () => {
  const response = await request(app).get('/api/missing');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, {
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  });
});

test('invalid JSON returns a consistent 400 response', async () => {
  const response = await request(app)
    .post('/api/health')
    .set('Content-Type', 'application/json')
    .send('{');

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, {
    error: {
      code: 'BAD_REQUEST',
      message: 'Request could not be processed',
    },
  });
});
