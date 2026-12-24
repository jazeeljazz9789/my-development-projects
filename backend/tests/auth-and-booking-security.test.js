const request = require('supertest');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/prisma', () => ({
  user: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  category: {
    findUnique: jest.fn(),
  },
  provider: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  service: {
    findUnique: jest.fn(),
  },
  booking: {
    create: jest.fn(),
  },
  savedProvider: {
    findUnique: jest.fn().mockResolvedValue(null),
  },
  supportTicket: {
    create: jest.fn(),
  },
}));

// Bypass auth rate limiters for functional auth tests
jest.mock('../src/routes/auth.routes', () => {
  const actualExpress = require('express');
  const router = actualExpress.Router();
  const authController = require('../src/controllers/auth.controller');
  const { requireAuth } = require('../src/middleware/auth.middleware');
  router.post('/register', authController.register);
  router.post('/login', authController.login);
  router.get('/me', requireAuth, authController.getCurrentUser);
  router.put('/me', requireAuth, authController.updateCurrentUser);
  return router;
});

const prisma = require('../src/config/prisma');
const env = require('../src/config/env');
const errorHandler = require('../src/middleware/error.middleware');
const authRoutes = require('../src/routes/auth.routes');
const bookingRoutes = require('../src/routes/booking.routes');
const providerRoutes = require('../src/routes/provider.routes');
const serviceRoutes = require('../src/routes/service.routes');
const supportRoutes = require('../src/routes/support.routes');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/support', supportRoutes);
app.use(errorHandler);

const makeToken = (id) => jwt.sign({ id }, env.jwtSecret, { expiresIn: '1h' });

describe('Security, Validation, and Business Logic Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Auth Validation & Normalization', () => {
    it('rejects registration without phone number', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Alice', email: 'alice@example.com', password: 'password123' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects registration with short password (<6 chars)', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Alice', phone: '+919876543210', email: 'alice@example.com', password: '123' });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/at least 6/i);
    });

    it('blocks public admin registration', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Evil', phone: '+919876543210', email: 'evil@example.com', password: 'password123', role: 'admin' });

      expect(res.statusCode).toBe(403);
    });

    it('normalizes email to lowercase on registration and omits passwordHash', async () => {
      prisma.user.findFirst.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({
        id: 'u1',
        name: 'Alice',
        email: 'alice@example.com',
        phone: '+919876543210',
        role: 'customer',
        passwordHash: 'hashed',
      });

      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: '  Alice  ', phone: ' +919876543210 ', email: '  Alice@Example.COM ', password: 'password123' });

      expect(res.statusCode).toBe(201);
      expect(prisma.user.create).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({
          name: 'Alice',
          email: 'alice@example.com',
          phone: '+919876543210',
        }),
      }));
      expect(res.body.data.user.passwordHash).toBeUndefined();
      expect(res.body.data.token).toBeDefined();
    });

    it('performs case-insensitive email lookup on login', async () => {
      const hash = await bcrypt.hash('secret123', 4);
      prisma.user.findFirst.mockResolvedValue({
        id: 'u1',
        name: 'Alice',
        email: 'alice@example.com',
        phone: '+919876543210',
        role: 'customer',
        passwordHash: hash,
      });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'Alice@Example.com', password: 'secret123' });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.passwordHash).toBeUndefined();
    });
  });

  describe('Booking Price Integrity & Provider Validation', () => {
    it('computes booking price from database service record instead of client payload', async () => {
      const token = makeToken('cust1');
      prisma.user.findUnique.mockResolvedValue({ id: 'cust1', role: 'customer', status: 'active' });
      prisma.provider.findUnique.mockResolvedValue({ id: 'prov1', active: true, isVerified: true });
      prisma.service.findUnique.mockResolvedValue({ id: 'srv1', providerId: 'prov1', name: 'AC Repair', price: 750, active: true });
      prisma.booking.create.mockImplementation(async ({ data }) => ({ id: 'bk1', ...data }));

      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({ providerId: 'prov1', serviceId: 'srv1', price: 0, date: 'Tomorrow', time: '10:00 AM' });

      expect(res.statusCode).toBe(201);
      expect(prisma.booking.create).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({
          customerId: 'cust1',
          price: 750,
          amount: 750,
        }),
      }));
    });

    it('rejects booking for unverified provider', async () => {
      const token = makeToken('cust1');
      prisma.user.findUnique.mockResolvedValue({ id: 'cust1', role: 'customer', status: 'active' });
      prisma.provider.findUnique.mockResolvedValue({ id: 'prov1', active: true, isVerified: false });
      prisma.service.findUnique.mockResolvedValue({ id: 'srv1', providerId: 'prov1', price: 500, active: true });

      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({ providerId: 'prov1', serviceId: 'srv1' });

      expect(res.statusCode).toBe(404);
      expect(prisma.booking.create).not.toHaveBeenCalled();
    });
  });

  describe('Provider Visibility & Service Validation', () => {
    it('hides unverified provider from public getProviderById', async () => {
      prisma.provider.findUnique.mockResolvedValue({
        id: 'prov1',
        userId: 'ent1',
        active: true,
        isVerified: false,
      });

      const res = await request(app).get('/api/providers/prov1');
      expect(res.statusCode).toBe(404);
    });

    it('rejects negative service price on update', async () => {
      const token = makeToken('ent1');
      prisma.user.findUnique.mockResolvedValue({ id: 'ent1', role: 'entrepreneur', status: 'active' });
      prisma.service.findUnique.mockResolvedValue({ id: 'srv1', providerId: 'prov1' });
      prisma.provider.findUnique.mockResolvedValue({ id: 'prov1', userId: 'ent1' });

      const res = await request(app)
        .put('/api/services/srv1')
        .set('Authorization', `Bearer ${token}`)
        .send({ price: -50 });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('Support & Error Handling', () => {
    it('returns 201 on valid support ticket creation', async () => {
      const token = makeToken('cust1');
      prisma.user.findUnique.mockResolvedValue({ id: 'cust1', role: 'customer', status: 'active' });
      prisma.supportTicket.create.mockResolvedValue({ id: 't1', type: 'Contact Support', message: 'Help', status: 'NEW' });

      const res = await request(app)
        .post('/api/support')
        .set('Authorization', `Bearer ${token}`)
        .send({ type: 'Contact Support', message: 'Help' });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('returns 400 on malformed JSON body', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('{bad-json');

      expect(res.statusCode).toBe(400);
      expect(res.body.code).toBe('INVALID_JSON');
    });
  });
});
