'use strict';
/** HTTP-level tests that need no database: auth guards, validation, CORS, error safety. */
const request = require('supertest');
const jwt = require('jsonwebtoken');
const { createApp } = require('../src/app');

const app = createApp();

describe('protected routes reject unauthenticated requests', () => {
  test.each([
    ['get', '/api/auth/me'],
    ['get', '/api/dashboard'],
    ['get', '/api/interviews'],
    ['post', '/api/interviews'],
    ['get', '/api/resume/analyses'],
    ['post', '/api/resume/analyze'],
    ['post', '/api/resume/tailor'],
    ['post', '/api/resume/parse'],
    ['post', '/api/resume/export-pdf'],
    ['delete', '/api/interviews/507f1f77bcf86cd799439011'],
  ])('%s %s -> 401', async (method, url) => {
    const res = await request(app)[method](url);
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('forged / wrongly-signed token -> 401', async () => {
    const bad = jwt.sign({ sub: '507f1f77bcf86cd799439011' }, 'some-other-secret-that-is-long-enough-xxx');
    const res = await request(app).get('/api/interviews').set('Authorization', `Bearer ${bad}`);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_TOKEN');
  });

  test('alg=none token -> 401', async () => {
    const none = jwt.sign({ sub: '507f1f77bcf86cd799439011' }, null, { algorithm: 'none' });
    const res = await request(app).get('/api/interviews').set('Cookie', `rc_token=${none}`);
    expect(res.status).toBe(401);
  });
});

describe('validation and safety', () => {
  test('register with invalid body -> 400 with field details', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.error.details)).toBe(true);
  });

  test('login with operator injection -> 400 (never reaches DB)', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: { $gt: '' }, password: { $gt: '' } });
    expect(res.status).toBe(400);
  });

  test('malformed JSON -> 400 without stack trace', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).not.toMatch(/at .*\.js:\d+/);
  });

  test('unknown route -> 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
  });

  test('security headers present (helmet) and x-powered-by hidden', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  test('CORS allows configured origin and blocks others', async () => {
    const ok = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    const blocked = await request(app).get('/api/health').set('Origin', 'https://evil.example');
    expect(blocked.status).toBe(403);
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  test('logout clears the auth cookie', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie'].join(';')).toMatch(/rc_token=;/);
  });
});

describe('root route', () => {
  test('GET / explains this is the API and links to the website', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('CareerPilot AI API');
    expect(res.body.data.website).toBe('http://localhost:5173');
  });
});
