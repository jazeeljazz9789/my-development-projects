/**
 * Centralized environment & runtime capability helpers.
 * Never embeds hardcoded production secrets or private credentials.
 */

export function isDemoMode(): boolean {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
    return true;
  }
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'false') {
    return false;
  }
  // Allow demo conveniences only outside production when not explicitly disabled
  return process.env.NODE_ENV !== 'production';
}

export function getRazorpayCredentials(): {
  keyId: string | null;
  keySecret: string | null;
  isConfigured: boolean;
} {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || null;
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || null;

  const isPlaceholder =
    !keyId ||
    !keySecret ||
    keyId.includes('YourTestKeyId') ||
    keyId === 'rzp_test_vitalforge_demo' ||
    keySecret === 'your_test_secret_key' ||
    keySecret === 'demo_secret_key_testing_123';

  return {
    keyId,
    keySecret,
    isConfigured: !isPlaceholder,
  };
}

export function getAllowedOrigins(requestOrigin?: string | null): string[] {
  const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const origins = new Set<string>();

  if (configuredAppUrl) {
    try {
      origins.add(new URL(configuredAppUrl).origin);
    } catch {
      // Ignore malformed env URL
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }

  if (requestOrigin && origins.size === 0) {
    // Only if no explicit origin is configured outside dev
    origins.add(requestOrigin);
  }

  return Array.from(origins);
}
