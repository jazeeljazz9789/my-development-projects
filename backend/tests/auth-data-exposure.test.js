const request = require('supertest');
const express = require('express');
const errorHandler = require('../src/middleware/error.middleware');
const authRoutes = require('../src/routes/auth.routes');
const { requireAuth } = require('../src/middleware/auth.middleware');

jest.mock('../src/middleware/auth.middleware', () => {
  return {
    requireAuth: (req, res, next) => {
      // Mock authenticated user object which includes passwordHash
      // simulating what prisma.user.findUnique returns
      req.user = {
        id: 'user123',
        name: 'Test User',
        email: 'test@example.com',
        role: 'customer',
        passwordHash: '$2a$10$xyzsomehashedpassword',
      };
      next();
    },
    // Mock for rate limiters used in auth.routes
    loginLimiter: (req, res, next) => next(),
    registerLimiter: (req, res, next) => next()
  };
});

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use(errorHandler);

describe('Auth Data Exposure', () => {
  describe('GET /api/auth/me', () => {
    it('should not return passwordHash in the response', async () => {
      const res = await request(app).get('/api/auth/me');
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toBeDefined();
      
      // Ensure passwordHash is excluded
      expect(res.body.data.user.passwordHash).toBeUndefined();
      
      // Ensure legitimate fields are still present
      expect(res.body.data.user.id).toBe('user123');
      expect(res.body.data.user.name).toBe('Test User');
      expect(res.body.data.user.email).toBe('test@example.com');
      expect(res.body.data.user.role).toBe('customer');
    });
  });
});
