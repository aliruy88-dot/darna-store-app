import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, describe, it } from 'node:test';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';

const createdUserIds: string[] = [];

after(async () => {
  if (createdUserIds.length > 0) {
    await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  }
  await prisma.$disconnect();
});

describe('profile and conversations', () => {
  it('updates the profile and returns it from /api/auth/me', async () => {
    const email = `profile-${randomUUID()}@example.com`;
    const registration = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Profile Customer', email, password: 'Customer123!' })
      .expect(201);

    const token = registration.body.data.token as string;
    const userId = registration.body.data.user.id as string;
    createdUserIds.push(userId);

    const updated = await request(app)
      .patch('/api/me/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ phone: '+966 50 000 0000', city: 'Riyadh', address: 'Test address' })
      .expect(200);

    assert.equal(updated.body.success, true);
    assert.equal(updated.body.data.phone, '+966 50 000 0000');
    assert.equal(updated.body.data.city, 'Riyadh');

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    assert.equal(me.body.data.id, userId);
    assert.equal(me.body.data.phone, '+966 50 000 0000');
    assert.equal(me.body.data.city, 'Riyadh');
    assert.equal(me.body.data.address, 'Test address');
  });

  it('allows a buyer and the product seller to exchange messages', async () => {
    const email = `conversation-${randomUUID()}@example.com`;
    const registration = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Conversation Customer', email, password: 'Customer123!' })
      .expect(201);

    const token = registration.body.data.token as string;
    const userId = registration.body.data.user.id as string;
    createdUserIds.push(userId);

    const product = await prisma.product.findFirst({
      where: { isActive: true, sellerId: { not: null } },
      select: { id: true, sellerId: true },
    });
    assert.ok(product, 'A seeded product with a seller is required');

    const conversation = await request(app)
      .post('/api/conversations')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: product.id })
      .expect(201);

    const conversationId = conversation.body.data.id as string;
    const message = await request(app)
      .post(`/api/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${token}`)
      .send({ text: 'Hello from the integration test' })
      .expect(201);

    assert.equal(message.body.data.conversationId, conversationId);
    assert.equal(message.body.data.text, 'Hello from the integration test');

    const seller = await prisma.user.findUnique({
      where: { id: product.sellerId! },
      select: { email: true },
    });
    assert.ok(seller, 'The seeded seller must exist');

    const sellerLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: seller.email, password: 'Admin123!' })
      .expect(200);
    const sellerToken = sellerLogin.body.data.token as string;

    const sellerMessages = await request(app)
      .get(`/api/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .expect(200);

    assert.equal(sellerMessages.body.data.length, 1);
    assert.equal(sellerMessages.body.data[0].text, 'Hello from the integration test');

    const sellerReply = await request(app)
      .post(`/api/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ text: 'Reply from the seller' })
      .expect(201);

    assert.equal(sellerReply.body.data.text, 'Reply from the seller');

    const outsiderEmail = `outsider-${randomUUID()}@example.com`;
    const outsiderRegistration = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Outside Customer', email: outsiderEmail, password: 'Customer123!' })
      .expect(201);
    const outsiderToken = outsiderRegistration.body.data.token as string;
    createdUserIds.push(outsiderRegistration.body.data.user.id as string);

    const outsiderRead = await request(app)
      .get(`/api/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${outsiderToken}`)
      .expect(404);
    assert.equal(outsiderRead.body.error.code, 'CONVERSATION_NOT_FOUND');

    const outsiderSend = await request(app)
      .post(`/api/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${outsiderToken}`)
      .send({ text: 'This must not be delivered' })
      .expect(404);
    assert.equal(outsiderSend.body.error.code, 'CONVERSATION_NOT_FOUND');
  });
});
