const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates and parses a latitude or longitude value.
 * Returns { value } on success or { error } on validation failure.
 */
const parseCoordinate = (rawValue, fieldName) => {
  if (typeof rawValue !== 'number' && typeof rawValue !== 'string') {
    return { error: `Invalid ${fieldName} type` };
  }
  if (typeof rawValue === 'string' && rawValue.trim() === '') {
    return { error: `Invalid ${fieldName}` };
  }

  const numValue = Number(rawValue);
  if (!Number.isFinite(numValue)) {
    return { error: `Invalid ${fieldName}` };
  }

  if (fieldName === 'latitude' && (numValue < -90 || numValue > 90)) {
    return { error: 'Latitude must be between -90 and 90' };
  }
  if (fieldName === 'longitude' && (numValue < -180 || numValue > 180)) {
    return { error: 'Longitude must be between -180 and 180' };
  }

  return { value: numValue };
};

/**
 * Validates a non-negative finite number (or numeric string).
 */
const parseNonNegativeNumber = (rawValue, fieldName) => {
  if (typeof rawValue !== 'number' && typeof rawValue !== 'string') {
    return { error: `Invalid ${fieldName} type` };
  }
  if (typeof rawValue === 'string' && rawValue.trim() === '') {
    return { error: `Invalid ${fieldName}` };
  }

  const numValue = Number(rawValue);
  if (!Number.isFinite(numValue) || numValue < 0) {
    return { error: `${fieldName} must be a non-negative number` };
  }

  return { value: numValue };
};

/**
 * Parses boolean values or 'true'/'false' strings; returns undefined if invalid.
 */
const parseOptionalBoolean = (rawValue) => {
  if (typeof rawValue === 'boolean') return rawValue;
  if (rawValue === 'true') return true;
  if (rawValue === 'false') return false;
  return undefined;
};

const isValidEmail = (email) => typeof email === 'string' && EMAIL_REGEX.test(email.trim());

module.exports = {
  parseCoordinate,
  parseNonNegativeNumber,
  parseOptionalBoolean,
  isValidEmail,
};
