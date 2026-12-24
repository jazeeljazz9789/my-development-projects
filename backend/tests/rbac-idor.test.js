const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');

const adminRoutes = require('../src/routes/admin.routes');
const bookingRoutes = require('../src/routes/booking.routes');
const providerRoutes = require('../src/routes/provider.routes');
const serviceRoutes = require('../src/routes/service.routes');

const env = require('../src/config/env');
const errorHandler = require('../src/middleware/error.middleware');

// Mock Prisma
const prisma = require('../src/config/prisma');
jest.mock('../src/config/prisma', () => ({
  user: {
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0)
  },
  provider: {
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0),
    update: jest.fn()
  },
  service: {
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0),
    update: jest.fn(),
    delete: jest.fn()
  },
  booking: {
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0),
    update: jest.fn()
  },
  category: {
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0)
  },
  supportTicket: {
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0)
  },
  savedProvider: {
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0)
  }
}));

const app = express();
app.use(express.json());
app.use('/api/admin', adminRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/services', serviceRoutes);
app.use(errorHandler);

// Helper to generate a valid JWT
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: '1h' });
};

describe('RBAC & IDOR Security Validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('A. Unauthenticated Requests', () => {
    it('should return 401 when accessing protected endpoints without a token', async () => {
      const res = await request(app).get('/api/admin/users');
      expect(res.statusCode).toBe(401);
    });
  });

  describe('B/C. Role Boundaries (Admin Endpoints)', () => {
    it('should return 403 for Customer accessing admin endpoint', async () => {
      const token = generateToken('cust123');
      prisma.user.findUnique.mockResolvedValue({ id: 'cust123', role: 'customer', active: true, status: 'active' });
      
      const res = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${token}`);
        
      expect(res.statusCode).toBe(403);
    });

    it('should return 403 for Entrepreneur accessing admin endpoint', async () => {
      const token = generateToken('ent123');
      prisma.user.findUnique.mockResolvedValue({ id: 'ent123', role: 'entrepreneur', active: true, status: 'active' });
      
      const res = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${token}`);
        
      expect(res.statusCode).toBe(403);
    });

    it('should allow Admin accessing admin endpoint', async () => {
      const token = generateToken('adm123');
      prisma.user.findUnique.mockResolvedValue({ id: 'adm123', role: 'admin', active: true, status: 'active' });
      // Mock getUsers response to avoid 500
      prisma.user.findMany = jest.fn().mockResolvedValue([]);
      
      const res = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${token}`);
        
      expect(res.statusCode).toBe(200);
    });
  });

  describe('E/F. Entrepreneur Resource Ownership (IDOR Prevention)', () => {
    it('should return 403 when Entrepreneur A attempts to update Entrepreneur B provider', async () => {
      const token = generateToken('entA');
      prisma.user.findUnique.mockResolvedValue({ id: 'entA', role: 'entrepreneur', active: true, status: 'active' });
      
      // Mock the provider to belong to entB
      prisma.provider.findUnique.mockResolvedValue({ id: 'provB', userId: 'entB' });
      
      const res = await request(app)
        .put('/api/providers/provB')
        .set('Authorization', `Bearer ${token}`)
        .send({ businessName: 'Hacked!' });
        
      expect(res.statusCode).toBe(403);
    });

    it('should return 403 when Entrepreneur A attempts to update Entrepreneur B service', async () => {
      const token = generateToken('entA');
      prisma.user.findUnique.mockResolvedValue({ id: 'entA', role: 'entrepreneur', active: true, status: 'active' });
      
      // Target service
      prisma.service.findUnique.mockResolvedValue({ id: 'servB', providerId: 'provB' });
      // The provider belongs to entB
      prisma.provider.findUnique.mockResolvedValue({ id: 'provB', userId: 'entB' });
      
      const res = await request(app)
        .put('/api/services/servB')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Hacked Service' });
        
      expect(res.statusCode).toBe(403);
    });
  });

  describe('G. Booking Ownership (IDOR Prevention)', () => {
    it('should return 403 when Customer A attempts to view Customer B booking', async () => {
      const token = generateToken('custA');
      prisma.user.findUnique.mockResolvedValue({ id: 'custA', role: 'customer', active: true, status: 'active' });
      
      prisma.booking.findUnique.mockResolvedValue({ id: 'bookB', customerId: 'custB', providerId: 'provB' });
      
      const res = await request(app)
        .get('/api/bookings/bookB')
        .set('Authorization', `Bearer ${token}`);
        
      expect(res.statusCode).toBe(403);
    });

    it('should return 403 when Entrepreneur A attempts to view Entrepreneur B booking', async () => {
      const token = generateToken('entA');
      prisma.user.findUnique.mockResolvedValue({ id: 'entA', role: 'entrepreneur', active: true, status: 'active' });
      
      // Booking belongs to provider provB
      prisma.booking.findUnique.mockResolvedValue({ id: 'bookB', customerId: 'custB', providerId: 'provB' });
      // Provider provB belongs to entB
      prisma.provider.findUnique.mockResolvedValue({ id: 'provB', userId: 'entB' });
      
      const res = await request(app)
        .get('/api/bookings/bookB')
        .set('Authorization', `Bearer ${token}`);
        
      expect(res.statusCode).toBe(403);
    });
  });
});
