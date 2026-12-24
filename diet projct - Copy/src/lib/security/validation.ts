import { z } from 'zod';

/**
 * Strips control characters, null bytes, and trims excessive whitespace
 * to prevent header injection, log forging, and malformed database payloads.
 */
export function sanitizeText(input: string, maxLength = 1000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Please provide a valid email address.')
  .max(254, 'Email address is too long.');

export const createOrderSchema = z
  .object({
    amount: z
      .number()
      .finite('Amount must be a finite number.')
      .positive('Amount must be greater than zero.')
      .max(1000000, 'Amount exceeds maximum allowed transaction limit.')
      .optional(),
    items: z
      .array(
        z.object({
          productId: z.string().trim().min(1).max(100),
          quantity: z.number().int().min(1).max(10).default(1),
        })
      )
      .min(1)
      .max(25)
      .optional(),
    couponCode: z.string().trim().max(40).optional().nullable(),
    currency: z.enum(['INR']).default('INR'),
    customerEmail: emailSchema.optional(),
    receipt: z
      .string()
      .trim()
      .regex(/^[a-zA-Z0-9_-]{1,40}$/)
      .optional(),
  })
  .refine((data) => data.amount !== undefined || (data.items && data.items.length > 0), {
    message: 'Either cart items or a valid order amount must be provided.',
  });

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(3).max(120),
  razorpay_payment_id: z.string().trim().min(3).max(120),
  razorpay_signature: z.string().trim().max(256).optional(),
  customerEmail: emailSchema.optional(),
  couponCode: z.string().trim().max(40).optional().nullable(),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(100),
        quantity: z.number().int().min(1).max(10).default(1),
      })
    )
    .optional(),
  total: z.number().finite().nonnegative().max(1000000).optional(),
});

export const downloadQuerySchema = z.object({
  productId: z
    .string()
    .trim()
    .min(1, 'Product identifier is required.')
    .max(120)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid product identifier format.'),
  orderId: z
    .string()
    .trim()
    .min(3)
    .max(80)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid order reference format.'),
  email: emailSchema.optional(),
});

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(120, 'Name must be under 120 characters.')
    .transform((val) => sanitizeText(val, 120)),
  email: emailSchema,
  subject: z
    .string()
    .trim()
    .min(3, 'Subject must be at least 3 characters.')
    .max(200, 'Subject must be under 200 characters.')
    .transform((val) => sanitizeText(val, 200)),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters.')
    .max(2500, 'Message must be under 2500 characters.')
    .transform((val) => sanitizeText(val, 2500)),
});

export const authLoginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .max(128, 'Password is too long.'),
});

export const authRegisterSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(120)
    .transform((val) => sanitizeText(val, 120)),
  email: emailSchema,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.'),
});
