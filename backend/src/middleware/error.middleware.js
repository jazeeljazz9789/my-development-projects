const { errorResponse } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  if (process.env.NODE_ENV !== 'test') {
    console.error(err.message || 'Unhandled server error');
  }

  let message = 'Internal Server Error';
  let statusCode = 500;
  let code = 'INTERNAL_ERROR';

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON request payload.';
    code = 'INVALID_JSON';
  } else if (err.message && err.message.startsWith('CORS policy violation')) {
    statusCode = 403;
    message = 'Origin not allowed by CORS policy.';
    code = 'CORS_FORBIDDEN';
  } else if (err.code === 'P2002') {
    statusCode = 409;
    message = 'A record with this value already exists.';
    code = 'CONFLICT';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Requested resource was not found.';
    code = 'NOT_FOUND';
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Invalid reference ID provided.';
    code = 'VALIDATION_ERROR';
  } else if (err.statusCode && err.statusCode < 500) {
    statusCode = err.statusCode;
    message = err.message;
    code = err.code || 'ERROR';
  } else if (err.code && typeof err.code === 'number' && err.code > 20000) {
    statusCode = 400;
    message = 'Failed to process verification request. Please check your phone number and try again.';
    code = 'OTP_ERROR';
  } else if (
    err.message === 'OTP service is not configured' ||
    err.message === 'OTP Service SID is not configured'
  ) {
    statusCode = 503;
    message = 'OTP service is currently unavailable.';
    code = 'SERVICE_UNAVAILABLE';
  }

  return errorResponse(res, message, code, statusCode);
};

module.exports = errorHandler;
