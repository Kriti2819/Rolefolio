import 'dotenv/config';
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/db/prisma.js';

after(async () => {
  await prisma.$disconnect();
});

test('listing applications returns saved applications', async () => {
  const application = await prisma.jobApplication.create({
    data: {
      companyName: `List test ${Date.now()}`,
      jobTitle: 'Backend Developer',
    },
  });

  try {
    const response = await request(app).get('/api/applications');

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body.data.applications));

    const listedApplication = response.body.data.applications.find(
      (item) => item.id === application.id,
    );

    assert.ok(listedApplication);
    assert.equal(listedApplication.companyName, application.companyName);
  } finally {
    await prisma.jobApplication.delete({
      where: { id: application.id },
    });
  }
});

test('retrieving an application by ID returns that application', async () => {
  const application = await prisma.jobApplication.create({
    data: {
      companyName: `Get by ID test ${Date.now()}`,
      jobTitle: 'Backend Developer',
    },
  });

  try {
    const response = await request(app)
      .get(`/api/applications/${application.id}`);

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
  const response = await request(app)
    .get('/api/applications/missing-application-id');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, {
    error: {
      code: 'APPLICATION_NOT_FOUND',
      message: 'Job application not found',
    },
  });
});

test('deleting an application removes it and a repeat delete returns 404', async () => {
  const application = await prisma.jobApplication.create({
    data: {
      companyName: `Delete test ${Date.now()}`,
      jobTitle: 'Backend Developer',
    },
  });
  const url = `/api/applications/${application.id}`;

  try {
    const response = await request(app).delete(url);

    assert.equal(response.status, 204);
    assert.equal(response.text, '');

    const savedApplication = await prisma.jobApplication.findUnique({
      where: { id: application.id },
    });
    assert.equal(savedApplication, null);

    const repeatResponse = await request(app).delete(url);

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
    const response = await request(app)
      .post('/api/applications')
      .send({ companyName, jobTitle: 'Backend Developer' });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.application.companyName, companyName);
    assert.equal(response.body.data.application.jobTitle, 'Backend Developer');
    assert.equal(response.body.data.application.status, 'SAVED');
    assert.equal(response.body.data.application.userId, null);

    applicationId = response.body.data.application.id;
    const savedApplication = await prisma.jobApplication.findUnique({
      where: { id: applicationId },
    });

    assert.ok(savedApplication);
    assert.equal(savedApplication.companyName, companyName);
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
    const response = await request(app)
      .post('/api/applications')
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
    const response = await request(app).post('/api/applications').send(body);

    assert.equal(response.status, 400);
    assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  }
});