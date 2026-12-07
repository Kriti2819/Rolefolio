import 'dotenv/config';
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import bcrypt from 'bcryptjs';
import { randomBytes, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/db/prisma.js';

after(async () => {
  await prisma.$disconnect();
});

test('registration validates input, hashes passwords, and handles duplicate emails', async () => {
  const email = `registration-${randomUUID()}@example.test`;
  const password = 'careerflow-test-password';
  const previousJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = randomBytes(32).toString('hex');

  const invalidResponse = await request(app)
    .post('/api/auth/register')
    .send({ email: 'not-an-email', password: 'short' });

  assert.equal(invalidResponse.status, 400);
  assert.equal(invalidResponse.body.error.code, 'VALIDATION_ERROR');
  assert.ok(invalidResponse.body.error.details.length > 0);

  try {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: email.toUpperCase(), password });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.user.email, email);
    assert.equal('passwordHash' in response.body.data.user, false);
    assert.equal('password' in response.body.data.user, false);

    const savedUser = await prisma.user.findUnique({ where: { email } });
    assert.ok(savedUser);
    assert.notEqual(savedUser.passwordHash, password);
    assert.equal(await bcrypt.compare(password, savedUser.passwordHash), true);

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({ email: email.toUpperCase(), password });

    assert.equal(loginResponse.status, 200);
    assert.equal(loginResponse.body.data.user.id, savedUser.id);
    assert.equal(loginResponse.body.data.user.email, email);
    assert.equal(typeof loginResponse.body.data.token, 'string');

    const claims = jwt.verify(loginResponse.body.data.token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      audience: 'careerflow-ai-api',
      issuer: 'careerflow-ai',
    });
    assert.equal(claims.sub, savedUser.id);
    assert.ok(claims.exp > claims.iat);

    const wrongPasswordResponse = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'incorrect-password' });
    const unknownEmailResponse = await request(app)
      .post('/api/auth/login')
      .send({ email: `unknown-${email}`, password });

    assert.equal(wrongPasswordResponse.status, 401);
    assert.deepEqual(wrongPasswordResponse.body, unknownEmailResponse.body);

    const duplicateResponse = await request(app)
      .post('/api/auth/register')
      .send({ email, password });

    assert.equal(duplicateResponse.status, 409);
    assert.equal(duplicateResponse.body.error.code, 'EMAIL_IN_USE');
  } finally {
    await prisma.user.deleteMany({ where: { email } });
    if (previousJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousJwtSecret;
    }
  }
});
