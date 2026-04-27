import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { sessionReducer } from '../sessionReducer.js';
import { createSession, createLocationRecord } from '../models.js';

// Arbitrary: a valid LocationRecord
const locationRecord = () =>
  fc.record({
    lat: fc.float({ min: -90, max: 90, noNaN: true }),
    lng: fc.float({ min: -180, max: 180, noNaN: true }),
    timestamp: fc.integer({ min: 0, max: Number.MAX_SAFE_INTEGER }),
  });

// Arbitrary: a session state with history below the 50-entry cap
const sessionBelowCap = () =>
  fc.integer({ min: 0, max: 49 }).chain((histLen) =>
    fc.array(locationRecord(), { minLength: histLen, maxLength: histLen }).map((history) => ({
      ...createSession('phone'),
      isActive: true,
      status: 'tracking',
      history,
    }))
  );

describe('sessionReducer property tests', () => {
  // Feature: tracking-device, Property 5: Tracking history cap
  it('Property 5: history never exceeds 50 entries and retains the 50 most recent', () => {
    // Validates: Requirements 7.3
    fc.assert(
      fc.property(
        fc.array(locationRecord(), { minLength: 51, maxLength: 200 }),
        (records) => {
          let state = { ...createSession('phone'), isActive: true, status: 'tracking' };
          for (const record of records) {
            state = sessionReducer(state, { type: 'UPDATE_LOCATION', payload: record });
          }

          // History must never exceed 50
          expect(state.history.length).toBeLessThanOrEqual(50);

          // Must contain the 50 most recent entries (in order)
          const expected = records.slice(-50);
          expect(state.history).toEqual(expected);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: tracking-device, Property 6: History is chronological
  it('Property 6: history entries are in chronological order', () => {
    // Validates: Requirements 7.2
    fc.assert(
      fc.property(
        fc.array(locationRecord(), { minLength: 2 }).chain((records) => {
          // Sort records by timestamp to guarantee monotonically increasing timestamps
          const sorted = [...records].sort((a, b) => a.timestamp - b.timestamp);
          return fc.constant(sorted);
        }),
        (records) => {
          let state = { ...createSession('phone'), isActive: true, status: 'tracking' };
          for (const record of records) {
            state = sessionReducer(state, { type: 'UPDATE_LOCATION', payload: record });
          }

          for (let i = 1; i < state.history.length; i++) {
            expect(state.history[i].timestamp).toBeGreaterThanOrEqual(
              state.history[i - 1].timestamp
            );
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: tracking-device, Property 8: History grows monotonically
  it('Property 8: dispatching UPDATE_LOCATION below cap increases history length by exactly 1', () => {
    // Validates: Requirements 5.2
    fc.assert(
      fc.property(sessionBelowCap(), locationRecord(), (state, record) => {
        const oldLength = state.history.length;
        const newState = sessionReducer(state, { type: 'UPDATE_LOCATION', payload: record });
        expect(newState.history.length).toBe(oldLength + 1);
      }),
      { numRuns: 100 }
    );
  });
});
