import 'dotenv/config';
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/db/prisma.js';

after(async () => {
  await prisma.$disconnect();
});

test('clearing a follow-up removes it from pending and keeps the referral', async () => {
  const application = await prisma.jobApplication.create({
    data: {
      companyName: 'Follow-up integration test',
      status: 'POTENTIAL_OPPORTUNITY',
    },
  });
  const referralsUrl = `/api/applications/${application.id}/referrals`;
  const pendingUrl = '/api/referrals?followUp=pending';

  try {
    const created = await request(app).post(referralsUrl).send({
      contactName: 'Test Contact',
      nextFollowUpDate: '2000-01-01',
    });
    assert.equal(created.status, 201);
    const { id } = created.body.data.referral;
    assert.equal(created.body.data.referral.nextFollowUpDate, '2000-01-01T00:00:00.000Z');

    const pendingBefore = await request(app).get(pendingUrl);
    assert.equal(pendingBefore.status, 200);
    assert.ok(pendingBefore.body.data.referrals.some((referral) => referral.id === id));

    const updated = await request(app).patch(`${referralsUrl}/${id}`).send({
      nextFollowUpDate: null,
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.referral.nextFollowUpDate, null);

    const pendingAfter = await request(app).get(pendingUrl);
    assert.equal(pendingAfter.status, 200);
    assert.ok(!pendingAfter.body.data.referrals.some((referral) => referral.id === id));

    const linked = await request(app).get(referralsUrl);
    assert.equal(linked.status, 200);
    const savedReferral = linked.body.data.referrals.find((referral) => referral.id === id);
    assert.ok(savedReferral);
    assert.equal(savedReferral.nextFollowUpDate, null);
  } finally {
    await prisma.jobApplication.delete({ where: { id: application.id } });
  }
});
