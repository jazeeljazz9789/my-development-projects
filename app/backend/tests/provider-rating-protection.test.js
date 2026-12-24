const request = require('supertest');
const express = require('express');
const errorHandler = require('../src/middleware/error.middleware');
const providerRoutes = require('../src/routes/provider.routes');

// Mock Prisma
jest.mock('../src/config/prisma', () => {
  return {
    provider: {
      findUnique: jest.fn().mockResolvedValue({ id: 'prov123', userId: 'user123' }),
      update: jest.fn()
    },
    $executeRawUnsafe: jest.fn().mockResolvedValue({})
  };
});
const prisma = require('../src/config/prisma');

// Mock auth middleware for admin role
jest.mock('../src/middleware/auth.middleware', () => {
  return {
    requireAuth: (req, res, next) => {
      req.user = { id: 'admin123', role: 'admin' };
      next();
    },
    optionalAuth: (req, res, next) => next(),
    requireRole: () => (req, res, next) => next()
  };
});

const app = express();
app.use(express.json());
app.use('/api/providers', providerRoutes);
app.use(errorHandler);

describe('Provider Rating Protection (Admin)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('PUT /api/providers/:id', () => {
    it('should ignore rating and reviewCount fields in admin update', async () => {
      prisma.provider.update.mockResolvedValue({ id: 'prov123', businessName: 'Updated Name', rating: 4.5, reviewCount: 10 });
      
      const res = await request(app)
        .put('/api/providers/prov123')
        .send({ 
          businessName: 'Updated Name',
          isVerified: true,
          rating: 5.0, // Malicious admin attempting to override rating
          reviewCount: 999
        });
      
      expect(res.statusCode).toBe(200);
      expect(prisma.provider.update).toHaveBeenCalledTimes(1);
      
      const updateCallArgs = prisma.provider.update.mock.calls[0][0];
      
      // Valid fields should be passed
      expect(updateCallArgs.data.businessName).toBe('Updated Name');
      expect(updateCallArgs.data.isVerified).toBe(true);
      
      // Computed fields must be ignored/dropped from the Prisma update data
      expect(updateCallArgs.data.rating).toBeUndefined();
      expect(updateCallArgs.data.reviewCount).toBeUndefined();
    });

    it('should allow updates to normal fields', async () => {
      prisma.provider.update.mockResolvedValue({ id: 'prov123' });
      
      const res = await request(app)
        .put('/api/providers/prov123')
        .send({ 
          description: 'New desc',
          phone: '1234567890'
        });
      
      expect(res.statusCode).toBe(200);
      expect(prisma.provider.update).toHaveBeenCalledTimes(1);
      
      const updateCallArgs = prisma.provider.update.mock.calls[0][0];
      expect(updateCallArgs.data.description).toBe('New desc');
      expect(updateCallArgs.data.phone).toBe('1234567890');
    });
  });
});
