# Mohalla Backend

Small Node.js backend for secure API.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and configure credentials.
3. `npm start` (or `npm run dev` for local development)

## Environment Variables

- `PORT`: Port to run the server on (default: 3000)
- `ALLOWED_ORIGINS`: Comma separated allowed origins for CORS

**SECURITY WARNING**: Never commit your `.env` file or expose credentials to the frontend.

## API Endpoints

### GET /health
Health check endpoint.
Response: `{ "status": "ok" }`

### POST /api/otp/send-otp
Send an OTP to the given phone number.
Request: `{ "phone": "+919876543210" }`
Response: `{ "success": true, "message": "OTP sent successfully" }`

### POST /api/otp/verify-otp
Verify the OTP for the given phone number.
Request: `{ "phone": "+919876543210", "code": "123456" }`
Response: `{ "success": true, "verified": true }`
