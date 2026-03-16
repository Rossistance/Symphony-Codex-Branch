import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { SymphonyStorage } from '../src/index.js';

test('storage creates and reads tasks', () => {
  const db = path.join(os.tmpdir(), `sym-${Date.now()}.db`);
  const storage = new SymphonyStorage(db);
  storage.createTask({ id: '1', title: 'Task', status: 'open' });
  assert.equal(storage.listTasks().length, 1);
});
