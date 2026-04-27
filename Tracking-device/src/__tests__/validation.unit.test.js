import { describe, it, expect } from 'vitest';
import { validatePhone, validateLat, validateLng } from '../validation.js';

// Validates: Requirements 2.2, 2.3
describe('validatePhone', () => {
  it('returns null for a valid E.164 number (+1234567)', () => {
    expect(validatePhone('+1234567')).toBeNull();
  });

  it('returns null for a valid E.164 number with more digits (+12345678901234)', () => {
    expect(validatePhone('+12345678901234')).toBeNull();
  });

  it('returns an error for a number missing the + prefix (1234567890)', () => {
    expect(validatePhone('1234567890')).not.toBeNull();
  });

  it('returns an error for +0123456 (zero country code)', () => {
    expect(validatePhone('+0123456')).not.toBeNull();
  });

  it('returns an error for an empty string', () => {
    expect(validatePhone('')).not.toBeNull();
  });

  it('returns an error for a number that is too short (+12345)', () => {
    expect(validatePhone('+12345')).not.toBeNull();
  });

  it('returns an error for a number that is too long (+1234567890123456)', () => {
    expect(validatePhone('+1234567890123456')).not.toBeNull();
  });
});

// Validates: Requirements 3.2, 3.3
describe('validateLat', () => {
  it('returns null for -90 (lower boundary)', () => {
    expect(validateLat(-90)).toBeNull();
  });

  it('returns null for 90 (upper boundary)', () => {
    expect(validateLat(90)).toBeNull();
  });

  it('returns null for 0 (midpoint)', () => {
    expect(validateLat(0)).toBeNull();
  });

  it('returns an error for -90.0001 (just below lower boundary)', () => {
    expect(validateLat(-90.0001)).not.toBeNull();
  });

  it('returns an error for 90.0001 (just above upper boundary)', () => {
    expect(validateLat(90.0001)).not.toBeNull();
  });

  it('returns an error for a non-numeric string', () => {
    expect(validateLat('abc')).not.toBeNull();
  });

  it('returns an error for an empty string', () => {
    expect(validateLat('')).not.toBeNull();
  });

  it('returns null for numeric string "45"', () => {
    expect(validateLat('45')).toBeNull();
  });
});

// Validates: Requirements 3.2, 3.4
describe('validateLng', () => {
  it('returns null for -180 (lower boundary)', () => {
    expect(validateLng(-180)).toBeNull();
  });

  it('returns null for 180 (upper boundary)', () => {
    expect(validateLng(180)).toBeNull();
  });

  it('returns null for 0 (midpoint)', () => {
    expect(validateLng(0)).toBeNull();
  });

  it('returns an error for 180.0001 (just above upper boundary)', () => {
    expect(validateLng(180.0001)).not.toBeNull();
  });

  it('returns an error for -180.0001 (just below lower boundary)', () => {
    expect(validateLng(-180.0001)).not.toBeNull();
  });

  it('returns an error for a non-numeric string', () => {
    expect(validateLng('xyz')).not.toBeNull();
  });

  it('returns an error for an empty string', () => {
    expect(validateLng('')).not.toBeNull();
  });

  it('returns null for numeric string "90"', () => {
    expect(validateLng('90')).toBeNull();
  });
});
