const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');

process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';

const { app } = require('../server');
const challengeService = require('../lib/challengeService');

let server;
let baseUrl;
let customerToken;
let customerId;

describe('OWASP Top 10:2025 Vulnerabilities & Challenge Solvers', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    // Authenticate as normal customer
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'jimmy@sandwich.shop', password: 'sandwichlover' })
    });
    const loginData = await loginRes.json();
    customerToken = loginData.token;
    customerId = loginData.user.id;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  test('A05:2025 - SQL Injection in Sandwich Search', async () => {
    // Inject single-quote payload to bypass isVip=0 filter and return hidden VIP items
    const res = await fetch(`${baseUrl}/api/sandwiches/search?q=%27%20OR%201%3D1%20--`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(data.count > 0);
    assert.strictEqual(challengeService.get('sqli_search').solved, true);
  });

  test('A01:2025 - Broken Access Control: IDOR on Orders', async () => {
    // Normal user accesses order 1 (which belongs to admin user 1)
    const res = await fetch(`${baseUrl}/api/orders/1`, {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.order.id, 1);
    assert.strictEqual(challengeService.get('idor_order').solved, true);
  });

  test('A01:2025 - Broken Access Control: Privilege Escalation', async () => {
    // Normal user tampers with role field in profile update
    const res = await fetch(`${baseUrl}/api/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${customerToken}`
      },
      body: JSON.stringify({ role: 'admin' })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.profile.role, 'admin');
    assert.strictEqual(challengeService.get('privilege_escalation').solved, true);
  });

  test('A02:2025 - Security Misconfiguration: Verbose Debug Disclosure', async () => {
    const res = await fetch(`${baseUrl}/api/debug/env`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(data.jwtSecret);
    assert.strictEqual(challengeService.get('verbose_debug').solved, true);
  });

  test('A04:2025 - Cryptographic Failures: Admin Login with Cracked MD5', async () => {
    // Admin password 'admin123' hashed with unsalted MD5
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@sandwich.shop', password: 'admin123' })
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(challengeService.get('weak_crypto').solved, true);
  });

  test('A05:2025 - Injection: Stored XSS in Sandwich Reviews', async () => {
    const res = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        sandwichId: 1,
        rating: 5,
        comment: '<script>alert("XSS")</script> Best sub ever!'
      })
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(challengeService.get('xss_reviews').solved, true);
  });

  test('A06:2025 - Insecure Design: Negative Quantity / Price Tampering', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        items: [
          { sandwichId: 1, quantity: -2 }
        ]
      })
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.ok(data.total <= 0);
    assert.strictEqual(challengeService.get('business_logic_price').solved, true);
  });

  test('A08:2025 - Software and Data Integrity Failures: Prototype Pollution', async () => {
    const res = await fetch(`${baseUrl}/api/sandwiches/import-recipe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"__proto__": {"polluted": true}}'
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(challengeService.get('prototype_pollution').solved, true);
  });

  test('A10:2025 - Mishandling Exceptions: Fail-Open VIP Order', async () => {
    // Malformed VIP token structure causing TypeError in parser that fails open
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        items: [{ sandwichId: 9, quantity: 1 }], // Wagyu Melt (VIP item)
        vipToken: { invalid: "object-triggering-typeerror" }
      })
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(challengeService.get('fail_open_promo').solved, true);
  });
});
