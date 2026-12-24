const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const errorHandler = require('./middleware/error.middleware');
const { errorResponse } = require('./utils/response');

const app = express();
app.disable('x-powered-by');

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS configuration
const isDev = !env.isProduction;

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (native mobile apps, server-to-server, curl)
    if (!origin) return callback(null, true);

    if (isDev) {
      if (
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
        /^https?:\/\/(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(origin)
      ) {
        return callback(null, true);
      }
    }

    if (env.allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('CORS policy violation: origin not allowed'));
  },
  credentials: false
}));

// Global API rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// Body parser with size limit
app.use(express.json({ limit: '100kb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const categoryRoutes = require('./routes/category.routes');
const providerRoutes = require('./routes/provider.routes');
const serviceRoutes = require('./routes/service.routes');
const bookingRoutes = require('./routes/booking.routes');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const supportRoutes = require('./routes/support.routes');
const otpRoutes = require('./routes/otp.routes');

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/otp', otpRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  return errorResponse(res, 'Route not found', 'NOT_FOUND', 404);
});

// Error handling middleware
app.use(errorHandler);

if (require.main === module) {
  const PORT = env.port;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mohalla API server running on port ${PORT}`);
  });
}

module.exports = app;
