import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeText,
  createOrderSchema,
  verifyPaymentSchema,
  downloadQuerySchema,
  contactFormSchema,
  authLoginSchema,
  authRegisterSchema,
} from '../src/lib/security/validation';
import {
  checkRateLimit,
  resetRateLimitStore,
} from '../src/lib/security/rateLimit';
import {
  createRazorpaySignature,
  verifyRazorpaySignature,
} from '../src/lib/security/paymentSignature';

test('sanitizeText removes angle brackets and control bytes', () => {
  const dirty = '  Hello\u0000 <script>alert(1)</script> World  ';
  const clean = sanitizeText(dirty, 100);
  assert.equal(clean.includes('<'), false);
  assert.equal(clean.includes('>'), false);
  assert.equal(clean.includes('\u0000'), false);
  assert.equal(clean, 'Hello scriptalert(1)/script World');
});

test('createOrderSchema rejects negative/zero amounts and empty payloads', () => {
  assert.equal(createOrderSchema.safeParse({ amount: -100 }).success, false);
  assert.equal(createOrderSchema.safeParse({ amount: 0 }).success, false);
  assert.equal(createOrderSchema.safeParse({}).success, false);
  assert.equal(
    createOrderSchema.safeParse({
      items: [{ productId: 'prod-wl-01', quantity: 1 }],
      customerEmail: 'buyer@example.com',
    }).success,
    true
  );
});

test('verifyPaymentSchema rejects missing order or payment IDs', () => {
  assert.equal(
    verifyPaymentSchema.safeParse({ razorpay_payment_id: 'pay_123' }).success,
    false
  );
  assert.equal(
    verifyPaymentSchema.safeParse({
      razorpay_order_id: 'order_123',
      razorpay_payment_id: 'pay_123',
      razorpay_signature: 'abcdef',
    }).success,
    true
  );
});

test('downloadQuerySchema blocks path traversal or malformed order IDs', () => {
  assert.equal(
    downloadQuerySchema.safeParse({
      productId: '../etc/passwd',
      orderId: 'VF-2025-1001',
    }).success,
    false
  );
  assert.equal(
    downloadQuerySchema.safeParse({
      productId: 'prod-wl-01',
      orderId: 'VF-2025-1001;DROP',
    }).success,
    false
  );
  assert.equal(
    downloadQuerySchema.safeParse({
      productId: 'prod-wl-01',
      orderId: 'VF-2025-1001',
      email: 'user@example.com',
    }).success,
    true
  );
});

test('contactFormSchema validates lengths and normalizes email', () => {
  const shortMsg = contactFormSchema.safeParse({
    name: 'A',
    email: 'not-an-email',
    subject: 'Hi',
    message: 'Too short',
  });
  assert.equal(shortMsg.success, false);

  const valid = contactFormSchema.safeParse({
    name: 'Arjun Verma',
    email: '  ARJUN@Example.COM ',
    subject: 'Order Support',
    message: 'I would like help accessing my downloaded PDF diet blueprint.',
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.email, 'arjun@example.com');
  }
});

test('authLoginSchema and authRegisterSchema enforce password length requirements', () => {
  assert.equal(
    authLoginSchema.safeParse({ email: 'user@example.com', password: '123' }).success,
    false
  );
  assert.equal(
    authRegisterSchema.safeParse({
      name: 'Arjun',
      email: 'user@example.com',
      password: 'short',
    }).success,
    false
  );
  assert.equal(
    authRegisterSchema.safeParse({
      name: 'Arjun Verma',
      email: 'user@example.com',
      password: 'StrongPassword123',
    }).success,
    true
  );
});

test('checkRateLimit allows within quota and blocks once exceeded', () => {
  resetRateLimitStore();
  const key = 'test:127.0.0.1';

  const r1 = checkRateLimit(key, { limit: 2, windowMs: 60_000 });
  const r2 = checkRateLimit(key, { limit: 2, windowMs: 60_000 });
  const r3 = checkRateLimit(key, { limit: 2, windowMs: 60_000 });

  assert.equal(r1.allowed, true);
  assert.equal(r1.remaining, 1);
  assert.equal(r2.allowed, true);
  assert.equal(r2.remaining, 0);
  assert.equal(r3.allowed, false);
  assert.equal(r3.remaining, 0);
  assert.ok(r3.retryAfterSeconds >= 1);
});

test('verifyRazorpaySignature validates authentic HMAC-SHA256 digests and rejects tampering', () => {
  const secret = 'unit_test_razorpay_secret_key';
  const orderId = 'order_test_998877';
  const paymentId = 'pay_real_112233';
  const sig = createRazorpaySignature(orderId, paymentId, secret);

  assert.equal(
    verifyRazorpaySignature({
      orderId,
      paymentId,
      signature: sig,
      keySecret: secret,
    }),
    true
  );

  // Tampered orderId must fail
  assert.equal(
    verifyRazorpaySignature({
      orderId: 'order_tampered',
      paymentId,
      signature: sig,
      keySecret: secret,
    }),
    false
  );

  // Tampered signature length or value must fail
  assert.equal(
    verifyRazorpaySignature({
      orderId,
      paymentId,
      signature: '0'.repeat(sig.length),
      keySecret: secret,
    }),
    false
  );
});
