/** E.164 phone number regex */
const E164_REGEX = /^\+[1-9]\d{6,14}$/;

/**
 * Validates a phone number against E.164 format.
 * @param {string} value
 * @returns {string|null} null if valid, error string if invalid
 */
export function validatePhone(value) {
  if (E164_REGEX.test(value)) return null;
  return 'Phone number must be in E.164 format (e.g. +1234567890)';
}

/**
 * Validates a latitude value (must be a number in [-90, 90]).
 * @param {string|number} value
 * @returns {string|null} null if valid, error string if invalid
 */
export function validateLat(value) {
  const num = Number(value);
  if (value === '' || value === null || value === undefined || isNaN(num)) {
    return 'Latitude must be a number';
  }
  if (num < -90 || num > 90) {
    return 'Latitude must be between -90 and 90';
  }
  return null;
}

/**
 * Validates a longitude value (must be a number in [-180, 180]).
 * @param {string|number} value
 * @returns {string|null} null if valid, error string if invalid
 */
export function validateLng(value) {
  const num = Number(value);
  if (value === '' || value === null || value === undefined || isNaN(num)) {
    return 'Longitude must be a number';
  }
  if (num < -180 || num > 180) {
    return 'Longitude must be between -180 and 180';
  }
  return null;
}
