import crypto from 'crypto';

/**
 * Generates a hex HMAC-SHA256 signature for Razorpay order/payment pairs.
 */
export function createRazorpaySignature(
  orderId: string,
  paymentId: string,
  keySecret: string
): string {
  return crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

/**
 * Verifies a Razorpay signature using constant-time comparison to defeat timing side-channels.
 */
export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  keySecret: string;
}): boolean {
  const { orderId, paymentId, signature, keySecret } = params;
  if (!orderId || !paymentId || !signature || !keySecret) {
    return false;
  }

  const expectedHex = createRazorpaySignature(orderId, paymentId, keySecret);
  const actualBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');

  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}
