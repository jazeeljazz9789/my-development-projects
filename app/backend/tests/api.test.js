const request = require('supertest');
const express = require('express');
const errorHandler = require('../src/middleware/error.middleware');
const otpRoutes = require('../src/routes/otp.routes');

const app = express();
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/otp', otpRoutes);
app.use(errorHandler);

describe('OTP API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /health', () => {
    it('should return status ok', async () => {
      const res = await request(app).get('/health');
      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ status: 'ok' });
    });
  });

  describe('POST /api/otp/send-otp', () => {
    it('should validate phone presence', async () => {
      const res = await request(app).post('/api/otp/send-otp').send({});
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 503 for unavailable verification', async () => {
      const res = await request(app)
        .post('/api/otp/send-otp')
        .send({ phone: '+919876543210' });
      
      expect(res.statusCode).toBe(503);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/otp/verify-otp', () => {
    it('should validate missing phone or code', async () => {
      const res = await request(app).post('/api/otp/verify-otp').send({ phone: '+919876543210' });
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 503 for unavailable verification', async () => {
      const res = await request(app)
        .post('/api/otp/verify-otp')
        .send({ phone: '+919876543210', code: '123456' });
      
      expect(res.statusCode).toBe(503);
      expect(res.body.success).toBe(false);
      expect(res.body.verified).toBe(false);
    });
  });
});

