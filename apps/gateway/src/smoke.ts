import { app } from './index.js';
const res = await app.inject({ method: 'GET', url: '/health' });
if (res.statusCode !== 200) process.exit(1);
console.log('smoke ok');
await app.close();
