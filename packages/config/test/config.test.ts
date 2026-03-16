import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRuntimeConfig } from '../src/index.js';

test('config loads defaults', () => {
  const config = loadRuntimeConfig();
  assert.equal(typeof config.port, 'number');
  assert.equal(typeof config.host, 'string');
});
