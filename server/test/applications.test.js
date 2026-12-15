import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, mock, test } from 'node:test';
import { OAuth2Client } from 'google-auth-library';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/db/prisma.js';

const applicationsUrl = '/api/applications';
const fixtureGoogleIds = [];
const originalGoogleClientId = process.env.GOOGLE_CLIENT_ID;
let owner;
let otherUser;

async function signInForTest() {
  const googleId = randomUUID();
  const email = `${googleId}@example.com`;
  const agent = request.agent(app);
  const csrfToken = randomUUID();
  const verification = mock.method(OAuth2Client.prototype, 'verifyIdToken', async () => ({
    getPayload: () => ({ sub: googleId, email, email_verified: true }),
  }));

  fixtureGoogleIds.push(googleId);
  try {
    await agent.post('/api/auth/google')
      .set('Cookie', `g_csrf_token=${csrfToken}`)
      .send({ credential: 'test-credential', g_csrf_token: csrfToken })
      .expect(303);
    const response = await agent.get('/api/auth/me').expect(200);
    return { agent, id: response.body.data.user.id };
  } finally {
    verification.mock.restore();
  }
}

before(async () => {
  process.env.GOOGLE_CLIENT_ID ||= 'test-client-id';
  owner = await signInForTest();
  otherUser = await signInForTest();
});

after(async () => {
  try {
    await prisma.jobApplication.deleteMany({
      where: { user: { googleId: { in: fixtureGoogleIds } } },
    });
    await prisma.user.deleteMany({ where: { googleId: { in: fixtureGoogleIds } } });
  } finally {
    if (originalGoogleClientId === undefined) {
      delete process.env.GOOGLE_CLIENT_ID;
    } else {
      process.env.GOOGLE_CLIENT_ID = originalGoogleClientId;
    }
    await prisma.$disconnect();
  }
});

test('creating and listing applications require a session', async () => {
  await request(app).get(applicationsUrl).expect(401);
  await request(app).post(applicationsUrl).send({ companyName: 'Unauthorized test' }).expect(401);
});

test('listing applications returns only applications owned by the signed-in user', async () => {
  const application = await prisma.jobApplication.create({
    data: {
      companyName: `List test ${Date.now()}`,
      jobTitle: 'Backend Developer',
      userId: owner.id,
    },
  });

  try {
    const response = await owner.agent.get(applicationsUrl);

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body.data.applications));

    const listedApplication = response.body.data.applications.find(
      (item) => item.id === application.id,
    );

    assert.ok(listedApplication);
    assert.equal(listedApplication.companyName, application.companyName);

    const otherResponse = await otherUser.agent.get(applicationsUrl).expect(200);
    assert.deepEqual(otherResponse.body.data.applications, []);
  } finally {
    await prisma.jobApplication.delete({
      where: { id: application.id },
    });
  }
});

test('retrieving an application by ID requires its owner', async () => {
  const application = await prisma.jobApplication.create({
    data: {
      companyName: `Get by ID test ${Date.now()}`,
      jobTitle: 'Backend Developer',
      userId: owner.id,
    },
  });

  try {
    const url = `${applicationsUrl}/${application.id}`;
    await request(app).get(url).expect(401);
    await otherUser.agent.get(url).expect(404);
    const response = await owner.agent.get(url);

    assert.equal(response.status, 200);
    assert.equal(response.body.data.application.id, application.id);
    assert.equal(
      response.body.data.application.companyName,
      application.companyName,
    );
  } finally {
    await prisma.jobApplication.delete({
      where: { id: application.id },
    });
  }
});

test('retrieving a missing application returns not found', async () => {
  const response = await owner.agent
    .get('/api/applications/missing-application-id');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, {
    error: {
      code: 'APPLICATION_NOT_FOUND',
      message: 'Job application not found',
    },
  });
});

test('only the owner can update an application by ID', async () => {
  const application = await prisma.jobApplication.create({
    data: { companyName: 'Ownership update test', userId: owner.id },
  });
  const url = `${applicationsUrl}/${application.id}`;
  const changes = { status: 'APPLIED' };

  await request(app).patch(url).send(changes).expect(401);
  await otherUser.agent.patch(url).send(changes).expect(404);
  const unchanged = await prisma.jobApplication.findUniqueOrThrow({
    where: { id: application.id },
  });
  assert.equal(unchanged.status, 'SAVED');

  const response = await owner.agent.patch(url).send(changes).expect(200);
  assert.equal(response.body.data.application.status, 'APPLIED');
});

test('only the owner can delete an application and a repeat delete returns 404', async () => {
  const application = await prisma.jobApplication.create({
    data: {
      companyName: `Delete test ${Date.now()}`,
      jobTitle: 'Backend Developer',
      userId: owner.id,
    },
  });
  const url = `/api/applications/${application.id}`;

  try {
    await request(app).delete(url).expect(401);
    await otherUser.agent.delete(url).expect(404);
    const response = await owner.agent.delete(url);

    assert.equal(response.status, 204);
    assert.equal(response.text, '');

    const savedApplication = await prisma.jobApplication.findUnique({
      where: { id: application.id },
    });
    assert.equal(savedApplication, null);

    const repeatResponse = await owner.agent.delete(url);

    assert.equal(repeatResponse.status, 404);
    assert.equal(repeatResponse.body.error.code, 'APPLICATION_NOT_FOUND');
  } finally {
    await prisma.jobApplication.deleteMany({
      where: { id: application.id },
    });
  }
});

test('creating an application saves it and applies database defaults', async () => {
  const companyName = `Application test ${Date.now()}`;
  let applicationId;

  try {
    const response = await owner.agent
      .post(applicationsUrl)
      .send({ companyName, jobTitle: 'Backend Developer' });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.application.companyName, companyName);
    assert.equal(response.body.data.application.jobTitle, 'Backend Developer');
    assert.equal(response.body.data.application.status, 'SAVED');
    assert.equal(response.body.data.application.userId, owner.id);

    applicationId = response.body.data.application.id;
    const savedApplication = await prisma.jobApplication.findUnique({
      where: { id: applicationId },
    });

    assert.ok(savedApplication);
    assert.equal(savedApplication.companyName, companyName);
    assert.equal(savedApplication.userId, owner.id);
    assert.equal(savedApplication.status, 'SAVED');
    assert.equal(savedApplication.jobUrl, null);
    assert.equal(savedApplication.appliedAt, null);
  } finally {
    if (applicationId) {
      await prisma.jobApplication.delete({ where: { id: applicationId } });
    }
  }
});

test('creating an application accepts optional details and an explicit status', async () => {
  const companyName = `Application details test ${Date.now()}`;
  let applicationId;

  try {
    const response = await owner.agent
      .post(applicationsUrl)
      .send({
        companyName,
        jobTitle: 'Platform Engineer',
        jobUrl: 'https://example.com/jobs/123',
        jobDescription: 'Build backend services.',
        status: 'APPLIED',
        appliedAt: '2026-10-23T12:00:00Z',
        notes: 'Referred by a colleague.',
      });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.application.status, 'APPLIED');

    applicationId = response.body.data.application.id;
    const savedApplication = await prisma.jobApplication.findUnique({
      where: { id: applicationId },
    });

    assert.equal(savedApplication.jobUrl, 'https://example.com/jobs/123');
    assert.equal(savedApplication.jobDescription, 'Build backend services.');
    assert.equal(savedApplication.appliedAt.toISOString(), '2026-10-23T12:00:00.000Z');
    assert.equal(savedApplication.notes, 'Referred by a colleague.');
  } finally {
    if (applicationId) {
      await prisma.jobApplication.delete({ where: { id: applicationId } });
    }
  }
});

test('creating an application rejects invalid fields and client-supplied ownership', async () => {
  const invalidBodies = [
    { jobTitle: 'Backend Developer' },
    { companyName: 'Example Corp', jobTitle: 'x'.repeat(121) },
    { companyName: 'Example Corp', jobTitle: 'Developer', status: 'IN_PROGRESS' },
    {
      companyName: 'Example Corp',
      jobTitle: 'Developer',
      userId: 'another-users-id',
    },
  ];

  for (const body of invalidBodies) {
    const response = await owner.agent.post(applicationsUrl).send(body);

    assert.equal(response.status, 400);
    assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  }
});
