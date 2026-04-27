import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { validatePhone, validateLat, validateLng } from '../validation.js';

const E164_REGEX = /^\+[1-9]\d{6,14}$/;

describe('Validation property tests', () => {
  // Feature: tracking-device, Property 1: Valid phone numbers pass validation
  it('Property 1: valid E.164 phone numbers pass validation', () => {
    // Validates: Requirements 2.2
    fc.assert(
      fc.property(fc.stringMatching(/^\+[1-9]\d{6,14}$/), (s) => {
        expect(validatePhone(s)).toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  // Feature: tracking-device, Property 2: Invalid phone numbers are rejected
  it('Property 2: invalid phone numbers are rejected', () => {
    // Validates: Requirements 2.3
    fc.assert(
      fc.property(
        fc.string().filter((s) => !E164_REGEX.test(s)),
        (s) => {
          expect(validatePhone(s)).not.toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: tracking-device, Property 3: Latitude range validation
  it('Property 3: validateLat returns null iff value is in [-90, 90]', () => {
    // Validates: Requirements 3.2, 3.3
    fc.assert(
      fc.property(fc.float({ min: -200, max: 200, noNaN: true }), (v) => {
        const result = validateLat(v);
        if (v >= -90 && v <= 90) {
          expect(result).toBeNull();
        } else {
          expect(result).not.toBeNull();
        }
      }),
      { numRuns: 100 }
    );
  });

  // Feature: tracking-device, Property 4: Longitude range validation
  it('Property 4: validateLng returns null iff value is in [-180, 180]', () => {
    // Validates: Requirements 3.2, 3.4
    fc.assert(
      fc.property(fc.float({ min: -400, max: 400, noNaN: true }), (v) => {
        const result = validateLng(v);
        if (v >= -180 && v <= 180) {
          expect(result).toBeNull();
        } else {
          expect(result).not.toBeNull();
        }
      }),
      { numRuns: 100 }
    );
  });
});
