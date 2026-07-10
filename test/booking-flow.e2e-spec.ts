process.env.DB_TYPE = 'better-sqlite3';
process.env.DB_DATABASE = ':memory:';
process.env.JWT_SECRET = 'e2e-test-access-secret-not-for-production';
process.env.JWT_REFRESH_SECRET = 'e2e-test-refresh-secret-not-for-production';

import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { TrimPipe } from '../src/common/pipes/trim.pipe';

describe('Booking platform (e2e)', () => {
  let app: INestApplication<App>;
  let accessToken: string;
  let serviceId: string;

  const futureDate = (yearsAhead = 1) => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + yearsAhead);
    return d.toISOString().slice(0, 10);
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalPipes(
      new TrimPipe(),
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects registration with a weak/invalid payload', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: 'not-an-email', password: '123' })
      .expect(400);
  });

  it('rejects a payload containing unknown fields', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'unexpected-field@example.com',
        password: 'StrongP@ss1',
        isAdmin: true,
      })
      .expect(400);

    expect(JSON.stringify(res.body.message)).toMatch(/isAdmin/);
  });

  it('registers a new user and returns tokens', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'owner@en2h.com',
        password: 'StrongP@ss1',
        name: 'Owner',
      })
      .expect(201);

    expect(res.body.data.accessToken).toBeDefined();
    accessToken = res.body.data.accessToken;
  });

  it('rejects duplicate registration with the same email', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: 'owner@en2h.com', password: 'StrongP@ss1' })
      .expect(409);
  });

  it('logs in with correct credentials', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'owner@en2h.com', password: 'StrongP@ss1' })
      .expect(200);

    expect(res.body.data.accessToken).toBeDefined();
  });

  it('rejects login with the wrong password', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'owner@en2h.com', password: 'WrongPassword1' })
      .expect(401);
  });

  it('blocks unauthenticated service creation', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/services')
      .send({
        title: 'Haircut',
        description: 'A haircut',
        duration: 30,
        price: 20,
      })
      .expect(401);
  });

  it('creates a service when authenticated', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title: 'Haircut & Styling',
        description: 'Full haircut, wash and styling',
        duration: 45,
        price: 29.99,
      })
      .expect(201);

    expect(res.body.data.id).toBeDefined();
    serviceId = res.body.data.id;
  });

  it('allows anyone to create a booking without authentication', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/bookings')
      .send({
        customerName: 'Jane Doe',
        customerEmail: 'jane@example.com',
        customerPhone: '+1-555-0100',
        serviceId,
        bookingDate: futureDate(),
        bookingTime: '14:30',
      })
      .expect(201);

    expect(res.body.data.status).toBe('PENDING');
  });

  it('rejects a duplicate booking for the same service/date/time', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/bookings')
      .send({
        customerName: 'John Smith',
        customerEmail: 'john@example.com',
        customerPhone: '+1-555-0101',
        serviceId,
        bookingDate: futureDate(),
        bookingTime: '14:30',
      })
      .expect(409);
  });

  it('rejects a booking date in the past', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/bookings')
      .send({
        customerName: 'Old Timer',
        customerEmail: 'old@example.com',
        customerPhone: '+1-555-0102',
        serviceId,
        bookingDate: '2000-01-01',
        bookingTime: '09:00',
      })
      .expect(400);
  });

  it('rejects a booking against a non-existent service', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/bookings')
      .send({
        customerName: 'Ghost',
        customerEmail: 'ghost@example.com',
        customerPhone: '+1-555-0103',
        serviceId: '00000000-0000-0000-0000-000000000000',
        bookingDate: futureDate(),
        bookingTime: '09:00',
      })
      .expect(404);
  });

  it('blocks unauthenticated access to the bookings list', async () => {
    await request(app.getHttpServer()).get('/api/v1/bookings').expect(401);
  });

  it('lists bookings when authenticated', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/bookings?page=1&limit=10')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.data.items.length).toBeGreaterThan(0);
    expect(res.body.data.meta.total).toBeGreaterThan(0);
  });

  it('prevents a cancelled booking from being marked completed', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/bookings')
      .send({
        customerName: 'Cancel Me',
        customerEmail: 'cancel@example.com',
        customerPhone: '+1-555-0199',
        serviceId,
        bookingDate: futureDate(),
        bookingTime: '16:00',
      })
      .expect(201);

    const bookingId = created.body.data.id;

    await request(app.getHttpServer())
      .patch(`/api/v1/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.data.status).toBe('CANCELLED');
      });

    await request(app.getHttpServer())
      .patch(`/api/v1/bookings/${bookingId}/status`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ status: 'COMPLETED' })
      .expect(409);
  });
});
