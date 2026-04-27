import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import * as fc from 'fast-check';
import { useTracking } from '../hooks/useTracking.js';

// Mock locationService so we can track call timestamps without real I/O
vi.mock('../services/locationService.js', () => ({
  fetchLocation: vi.fn(),
}));

import { fetchLocation } from '../services/locationService.js';

// A minimal valid LocationRecord returned by the mock
const mockRecord = { lat: 10, lng: 20, timestamp: Date.now() };

describe('useTracking property tests', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    fetchLocation.mockResolvedValue(mockRecord);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  // Feature: tracking-device, Property 7: Polling interval invariant
  it('Property 7: no gap between consecutive fetchLocation calls exceeds 10,000 ms', () => {
    // Validates: Requirements 5.1
    fc.assert(
      fc.property(
        // Generate a sequence of 2–20 tick advances, each between 1 and 10,000 ms
        fc.array(fc.integer({ min: 1, max: 10000 }), { minLength: 2, maxLength: 20 }),
        (ticks) => {
          // Track wall-clock times of each fetchLocation invocation
          const callTimes = [];

          fetchLocation.mockImplementation(() => {
            callTimes.push(vi.getMockedSystemTime() ?? Date.now());
            return Promise.resolve(mockRecord);
          });

          const { result, unmount } = renderHook(() => useTracking());

          // Set up a valid phone input so canStart becomes true
          act(() => {
            result.current.setPhoneInput('+12345678');
          });

          // Start the session — this registers the setInterval
          act(() => {
            result.current.startSession();
          });

          // Advance fake clock by each tick in the sequence
          for (const tick of ticks) {
            act(() => {
              vi.advanceTimersByTime(tick);
            });
          }

          unmount();

          // The invariant: every gap between consecutive calls must be ≤ 10,000 ms.
          // The hook fires on each 10,000 ms boundary, so consecutive call gaps
          // should equal exactly POLL_INTERVAL_MS (10,000 ms) regardless of how
          // we slice the clock advances.
          for (let i = 1; i < callTimes.length; i++) {
            const gap = callTimes[i] - callTimes[i - 1];
            expect(gap).toBeLessThanOrEqual(10000);
          }
        }
      ),
      // Use a small numRuns because each run spins up a real React hook with fake timers
      { numRuns: 50 }
    );
  });
});
