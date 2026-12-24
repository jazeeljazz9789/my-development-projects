const request = require('supertest');
const express = require('express');

// Mock Prisma so rate-limit tests run fast and deterministically without a DB
jest.mock('../src/config/prisma', () => ({
  user: {
    findFirst: jest.fn().mockResolvedValue(null),
    create: jest.fn(),
  },
  category: {
    findUnique: jest.fn(),
  },
  provider: {
    create: jest.fn(),
  },
}));

const errorHandler = require('../src/middleware/error.middleware');
const authRoutes = require('../src/routes/auth.routes');

// Create a minimal test app that mounts auth routes
// We mock the auth controller to avoid needing a real database
function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use(errorHandler);
  return app;
}

describe('Auth Rate Limiting', () => {
  let app;

  beforeEach(() => {
    // Create a fresh app for each test to reset rate limit counters
    app = createTestApp();
  });

  describe('POST /api/auth/login rate limiting', () => {
    it('should allow requests before the limit is reached', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'testpassword' });

      // Should not be 429 (rate limited) - it may be 400/401/500 depending on DB,
      // but it should NOT be blocked by the rate limiter on first request
      expect(res.statusCode).not.toBe(429);
    });

    it('should block after exceeding the login limit', async () => {
      // Send 11 requests (limit is 10)
      for (let i = 0; i < 10; i++) {
        await request(app)
          .post('/api/auth/login')
          .send({ email: 'test@example.com', password: 'wrong' });
      }

      // The 11th request should be rate-limited
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'wrong' });

      expect(res.statusCode).toBe(429);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/too many login attempts/i);
    });

    it('should not reveal whether an account exists in rate-limit responses', async () => {
      // Exhaust the rate limit
      for (let i = 0; i < 10; i++) {
        await request(app)
          .post('/api/auth/login')
          .send({ email: 'nonexistent@example.com', password: 'wrong' });
      }

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nonexistent@example.com', password: 'wrong' });

      expect(res.statusCode).toBe(429);
      // Rate limit message must not indicate whether the account exists
      expect(res.body.message).not.toMatch(/not found/i);
      expect(res.body.message).not.toMatch(/no account/i);
      expect(res.body.message).not.toMatch(/does not exist/i);
    });

    it('should not expose sensitive credentials in rate-limit errors', async () => {
      for (let i = 0; i < 10; i++) {
        await request(app)
          .post('/api/auth/login')
          .send({ email: 'test@example.com', password: 'secretpassword123' });
      }

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'secretpassword123' });

      expect(res.statusCode).toBe(429);
      const bodyStr = JSON.stringify(res.body);
      expect(bodyStr).not.toContain('secretpassword123');
      expect(bodyStr).not.toContain('jwt');
      expect(bodyStr).not.toContain('token');
    });
  });

  describe('POST /api/auth/register rate limiting', () => {
    it('should allow requests before the limit is reached', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'new@example.com', password: 'test123' });

      // Should not be 429 on first request
      expect(res.statusCode).not.toBe(429);
    });

    it('should block after exceeding the registration limit', async () => {
      // Send 6 requests (limit is 5)
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/api/auth/register')
          .send({ name: 'Test', email: `test${i}@example.com`, password: 'test123' });
      }

      // The 6th request should be rate-limited
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'test99@example.com', password: 'test123' });

      expect(res.statusCode).toBe(429);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/too many registration attempts/i);
    });
  });
});
