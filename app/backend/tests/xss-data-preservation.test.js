const request = require('supertest');
const express = require('express');
const { Prisma } = require('@prisma/client');

// Mock Prisma
const prisma = require('../src/config/prisma');
jest.mock('../src/config/prisma', () => {
  return {
    provider: {
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    $executeRawUnsafe: jest.fn().mockResolvedValue({})
  };
});

const providerRoutes = require('../src/routes/provider.routes');
const errorHandler = require('../src/middleware/error.middleware');

// Mock Auth Middleware
jest.mock('../src/middleware/auth.middleware', () => ({
  requireAuth: (req, res, next) => {
    req.user = { id: 'admin123', role: 'admin' };
    next();
  },
  optionalAuth: (req, res, next) => next(),
  requireRole: () => (req, res, next) => next()
}));

const app = express();
app.use(express.json());
app.use('/api/providers', providerRoutes);
app.use(errorHandler);

describe('XSS & Data Storage Audit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should treat malicious strings as pure data without executing or corrupting them', async () => {
    const maliciousPayload = '<script>alert(1)</script>';
    
    // Mock the initial findUnique
    prisma.provider.findUnique.mockResolvedValue({ id: 'prov1', userId: 'admin123' });
    
    // Mock the update to return the malicious payload exactly as received
    prisma.provider.update.mockImplementation(async (args) => {
      return { id: 'prov1', businessName: args.data.businessName };
    });

    const res = await request(app)
      .put('/api/providers/prov1')
      .send({ businessName: maliciousPayload });

    expect(res.statusCode).toBe(200);
    
    // Assert the backend stored and returned it as raw data without attempting to execute it or strip it.
    // In our architecture, the client (Flutter) is responsible for safe text rendering (via Text() widget),
    // and the backend is responsible for preserving data integrity.
    expect(res.body.data.businessName).toBe(maliciousPayload);
  });
});
