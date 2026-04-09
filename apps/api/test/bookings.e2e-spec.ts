import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { ZodExceptionFilter } from '../src/filters/zod-exception.filter';

process.env.DATABASE_URL ??=
  'postgresql://postgres:password@localhost:5432/booking_db';
process.env.JWT_SECRET ??= 'super-secret-jwt-key-change-in-production';

describe('Booking flow (integration)', () => {
  let app: INestApplication;
  let httpServer: Parameters<typeof request>[0];
  let authToken: string;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    httpServer = app.getHttpServer() as Parameters<typeof request>[0];
    app.useGlobalFilters(new ZodExceptionFilter());
    await app.init();

    const response = await request(httpServer)
      .post('/auth/register')
      .send({
        name: 'Test User',
        email: `test-${Date.now()}@test.com`,
        password: '123456',
      });
    const body = response.body as { access_token: string };

    authToken = body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /bookings/available', () => {
    it('returns a slot list for a valid date (200)', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().slice(0, 10);

      const response = await request(httpServer)
        .get('/bookings/available')
        .query({ date });
      const body = response.body as Array<{
        timeSlot: string;
        available: boolean;
      }>;

      expect(response.status).toBe(200);
      expect(Array.isArray(body)).toBe(true);
      expect(body[0]).toHaveProperty('timeSlot');
      expect(body[0]).toHaveProperty('available');
    });

    it('returns 400 for a past date', async () => {
      const response = await request(httpServer)
        .get('/bookings/available')
        .query({ date: '2020-01-01' });

      expect(response.status).toBe(400);
    });

    it('returns 400 when the date query param is missing', async () => {
      const response = await request(httpServer).get('/bookings/available');

      expect(response.status).toBe(400);
    });
  });

  describe('POST /bookings', () => {
    const futureDate = `2099-12-${String((((Date.now() / 1000) | 0) % 20) + 10).padStart(2, '0')}`;

    it('returns 401 without a token', async () => {
      const response = await request(httpServer)
        .post('/bookings')
        .send({ date: futureDate, timeSlot: '09:00' });

      expect(response.status).toBe(401);
    });

    it('creates a valid booking (201)', async () => {
      const response = await request(httpServer)
        .post('/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ date: futureDate, timeSlot: '11:00' });
      const body = response.body as {
        booking: { id: string; timeSlot: string };
      };

      expect(response.status).toBe(201);
      expect(body.booking).toHaveProperty('id');
      expect(body.booking.timeSlot).toBe('11:00');
    });

    it('returns 409 for a second booking on the same slot', async () => {
      await request(httpServer)
        .post('/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ date: futureDate, timeSlot: '13:00' });

      const response = await request(httpServer)
        .post('/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ date: futureDate, timeSlot: '13:00' });

      expect(response.status).toBe(409);
    });

    it('returns 400 for an invalid slot', async () => {
      const response = await request(httpServer)
        .post('/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ date: futureDate, timeSlot: '07:00' });

      expect(response.status).toBe(400);
    });

    it('returns a Zod 400 response for an invalid format', async () => {
      const response = await request(httpServer)
        .post('/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ date: '15-12-2099', timeSlot: '9:00' });
      const body = response.body as { error: string };

      expect(response.status).toBe(400);
      expect(body.error).toBe('Validation Error');
    });
  });

  describe('GET /bookings/my', () => {
    it('returns 401 without a token', async () => {
      const response = await request(httpServer).get('/bookings/my');

      expect(response.status).toBe(401);
    });

    it("returns the authenticated user's bookings", async () => {
      const response = await request(httpServer)
        .get('/bookings/my')
        .set('Authorization', `Bearer ${authToken}`);
      const body = response.body as Array<Record<string, unknown>>;

      expect(response.status).toBe(200);
      expect(Array.isArray(body)).toBe(true);
    });
  });
});
