const request = require('supertest');
const express = require('express');
const errorHandler = require('../src/middleware/error.middleware');
const providerRoutes = require('../src/routes/provider.routes');
const { requireAuth } = require('../src/middleware/auth.middleware');

// Mock prisma
jest.mock('../src/config/prisma', () => ({
  provider: {
    findUnique: jest.fn().mockResolvedValue({ id: 'prov123', userId: 'user123' }),
    update: jest.fn().mockResolvedValue({ id: 'prov123' })
  },
  $executeRawUnsafe: jest.fn().mockResolvedValue({})
}));

const prisma = require('../src/config/prisma');

// Mock auth
jest.mock('../src/middleware/auth.middleware', () => {
  return {
    requireAuth: (req, res, next) => {
      req.user = { id: 'user123', role: 'entrepreneur' };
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

describe('Provider Coordinates Validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('PUT /api/providers/:id', () => {
    it('should allow valid numeric coordinates', async () => {
      const res = await request(app)
        .put('/api/providers/prov123')
        .send({ latitude: 12.34, longitude: 56.78 });
      
      expect(res.statusCode).toBe(200);
      expect(prisma.$executeRawUnsafe).toHaveBeenCalled();
    });

    it('should allow valid numeric string coordinates', async () => {
      const res = await request(app)
        .put('/api/providers/prov123')
        .send({ latitude: '12.34', longitude: '56.78' });
      
      expect(res.statusCode).toBe(200);
      expect(prisma.$executeRawUnsafe).toHaveBeenCalled();
    });

    it('should return 400 for invalid latitude string', async () => {
      const res = await request(app)
        .put('/api/providers/prov123')
        .send({ latitude: 'not-a-number' });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBeDefined();
      expect(prisma.$executeRawUnsafe).not.toHaveBeenCalled();
    });

    it('should return 400 for latitude outside [-90, 90]', async () => {
      const res = await request(app)
        .put('/api/providers/prov123')
        .send({ latitude: 91, longitude: 56.78 });
      
      expect(res.statusCode).toBe(400);
      expect(prisma.$executeRawUnsafe).not.toHaveBeenCalled();
    });

    it('should return 400 for longitude outside [-180, 180]', async () => {
      const res = await request(app)
        .put('/api/providers/prov123')
        .send({ latitude: 12.34, longitude: 181 });
      
      expect(res.statusCode).toBe(400);
      expect(prisma.$executeRawUnsafe).not.toHaveBeenCalled();
    });

    it('should return 400 for object coordinate input', async () => {
      const res = await request(app)
        .put('/api/providers/prov123')
        .send({ latitude: { foo: 'bar' } });
      
      expect(res.statusCode).toBe(400);
      expect(prisma.$executeRawUnsafe).not.toHaveBeenCalled();
    });

    it('should not throw 500 when coordinate is missing in partial update', async () => {
      const res = await request(app)
        .put('/api/providers/prov123')
        .send({ businessName: 'Test Business' });
      
      expect(res.statusCode).toBe(200);
      // Because latitude and longitude are not BOTH provided, PostGIS shouldn't run
      expect(prisma.$executeRawUnsafe).not.toHaveBeenCalled();
    });
  });
});
