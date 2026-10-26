const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('http');

process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';

const { app } = require('../server');

let server;
let baseUrl;

describe('Sandwich Shop API Tests', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  test('GET /api/sandwiches returns the sandwich menu', async () => {
    const res = await fetch(`${baseUrl}/api/sandwiches`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data.sandwiches));
    assert.ok(data.sandwiches.length > 0);
    assert.strictEqual(data.sandwiches[0].name, 'The Classic BLT');
  });

  test('POST /api/auth/register creates a new user', async () => {
    const testEmail = `testuser_${Date.now()}@sandwich.shop`;
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'password123',
        name: 'Test Customer'
      })
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.ok(data.token);
    assert.strictEqual(data.user.email, testEmail);
  });

  test('POST /api/auth/login logs in an existing user', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'jimmy@sandwich.shop',
        password: 'sandwichlover'
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(data.token);
    assert.strictEqual(data.user.email, 'jimmy@sandwich.shop');
  });

  test('GET /api/challenges returns challenge statistics and list', async () => {
    const res = await fetch(`${baseUrl}/api/challenges`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(data.stats);
    assert.ok(data.stats.total >= 10);
    assert.ok(Array.isArray(data.challenges));
  });
});
