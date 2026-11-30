import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { app } from '../src/app';

describe('API application', () => {
  it('returns a consistent health response', async () => {
    const response = await request(app).get('/api/health').expect(200);

    assert.equal(response.body.success, true);
    assert.equal(response.body.data.status, 'ok');
  });

  it('returns a consistent validation error', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'invalid', password: '' })
      .expect(422);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  });

  it('returns a consistent invalid-JSON error', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name":')
      .expect(400);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'INVALID_JSON');
  });

  it('protects private routes', async () => {
    const response = await request(app).get('/api/auth/me').expect(401);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'AUTH_REQUIRED');
  });

  it('returns a consistent not-found response', async () => {
    const response = await request(app).get('/api/does-not-exist').expect(404);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'NOT_FOUND');
  });
});
