import assert from 'node:assert/strict';
import test from 'node:test';
import { app } from '../src/index.js';

test('gateway health endpoint', async () => {
  const response = await app.inject({ method: 'GET', url: '/health' });
  assert.equal(response.statusCode, 200);
  await app.close();
});
