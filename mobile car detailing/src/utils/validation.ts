/**
 * Pure validation and sanitization helpers for client-side booking inputs.
 */

export function sanitizeText(value: string, maxLength = 200): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function sanitizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function isValidPhoneNumber(value: string): boolean {
  const digits = sanitizeDigits(value);
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidTelHref(value: string): boolean {
  return /^tel:\+?\d{7,15}$/.test(value.replace(/[\s()-]/g, ''));
}

export function buildSafeWhatsAppUrl(rawNumber: string, message?: string): string {
  const cleanNumber = sanitizeDigits(rawNumber);
  const base = `https://wa.me/${cleanNumber}`;
  if (!message) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message)}`;
}

export interface BookingValidationInput {
  name: string;
  phone: string;
  address: string;
  carModel?: string;
}

export interface BookingValidationErrors {
  name?: string;
  phone?: string;
  address?: string;
}

export function validateBookingInput(input: BookingValidationInput): BookingValidationErrors {
  const errors: BookingValidationErrors = {};
  const trimmedName = sanitizeText(input.name, 100);
  const trimmedAddress = sanitizeText(input.address, 300);

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!isValidPhoneNumber(input.phone)) {
    errors.phone = 'Enter a valid 10-digit phone number.';
  }

  if (trimmedAddress.length < 5) {
    errors.address = 'Please enter your doorstep locality or address.';
  }

  return errors;
}
