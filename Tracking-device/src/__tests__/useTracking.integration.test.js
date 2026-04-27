import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTracking } from '../hooks/useTracking.js';

// Mock locationService so tests don't hit real I/O
vi.mock('../services/locationService.js', () => ({
  fetchLocation: vi.fn(),
}));

import { fetchLocation } from '../services/locationService.js';

const makeRecord = (lat = 10, lng = 20, timestamp = Date.now()) => ({ lat, lng, timestamp });

describe('useTracking integration tests', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    fetchLocation.mockResolvedValue(makeRecord());
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  // ─── start → poll → stop lifecycle ───────────────────────────────────────

  describe('start → poll → stop lifecycle (Req 5.1, 5.3, 6.1, 6.2, 6.3)', () => {
    it('session is inactive and status is idle before starting', () => {
      const { result } = renderHook(() => useTracking());
      expect(result.current.session.isActive).toBe(false);
      expect(result.current.session.status).toBe('idle');
    });

    it('session becomes active after startSession with valid phone input', () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });
      act(() => { result.current.startSession(); });

      expect(result.current.session.isActive).toBe(true);
      expect(result.current.session.status).toBe('tracking');
    });

    it('polls locationService at each 10-second interval', async () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });
      act(() => { result.current.startSession(); });

      // Advance 3 full poll intervals
      await act(async () => { vi.advanceTimersByTime(10000); });
      await act(async () => { vi.advanceTimersByTime(10000); });
      await act(async () => { vi.advanceTimersByTime(10000); });

      expect(fetchLocation).toHaveBeenCalledTimes(3);
    });

    it('history grows with each successful poll', async () => {
      const records = [
        makeRecord(1, 1, 1000),
        makeRecord(2, 2, 2000),
        makeRecord(3, 3, 3000),
      ];
      let callCount = 0;
      fetchLocation.mockImplementation(() => Promise.resolve(records[callCount++]));

      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });
      act(() => { result.current.startSession(); });

      await act(async () => { vi.advanceTimersByTime(10000); });
      expect(result.current.session.history).toHaveLength(1);

      await act(async () => { vi.advanceTimersByTime(10000); });
      expect(result.current.session.history).toHaveLength(2);

      await act(async () => { vi.advanceTimersByTime(10000); });
      expect(result.current.session.history).toHaveLength(3);
    });

    it('stopSession ends the session and stops polling', async () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });
      act(() => { result.current.startSession(); });

      await act(async () => { vi.advanceTimersByTime(10000); });
      const callsBeforeStop = fetchLocation.mock.calls.length;

      act(() => { result.current.stopSession(); });

      // Advance more time — no additional calls should happen
      await act(async () => { vi.advanceTimersByTime(30000); });

      expect(result.current.session.isActive).toBe(false);
      expect(result.current.session.status).toBe('idle');
      expect(fetchLocation.mock.calls.length).toBe(callsBeforeStop);
    });

    it('history is retained after stopping the session (Req 6.4)', async () => {
      fetchLocation.mockResolvedValue(makeRecord(5, 5, 5000));

      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });
      act(() => { result.current.startSession(); });

      await act(async () => { vi.advanceTimersByTime(10000); });
      expect(result.current.session.history).toHaveLength(1);

      act(() => { result.current.stopSession(); });

      // History should still be there
      expect(result.current.session.history).toHaveLength(1);
    });

    it('fetchLocation is called with the correct mode and input', async () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+19876543210'); });
      act(() => { result.current.startSession(); });

      await act(async () => { vi.advanceTimersByTime(10000); });

      expect(fetchLocation).toHaveBeenCalledWith('phone', { phoneNumber: '+19876543210' });
    });

    it('sets updateError and status to error when fetchLocation throws', async () => {
      fetchLocation.mockRejectedValue(new Error('network error'));

      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });
      act(() => { result.current.startSession(); });

      await act(async () => { vi.advanceTimersByTime(10000); });

      expect(result.current.session.updateError).toBe(true);
      expect(result.current.session.status).toBe('error');
    });
  });

  // ─── offline / online network events ─────────────────────────────────────

  describe('offline/online event handling (Req 8.2, 8.3)', () => {
    it('shows networkBanner when offline event fires', () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });
      act(() => { result.current.startSession(); });

      act(() => { window.dispatchEvent(new Event('offline')); });

      expect(result.current.networkBanner).toBe('No network connection');
      expect(result.current.session.status).toBe('no-network');
    });

    it('suspends polling while offline — no fetchLocation calls during offline period', async () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });
      act(() => { result.current.startSession(); });

      // Go offline before any poll fires
      act(() => { window.dispatchEvent(new Event('offline')); });

      // Advance through several intervals
      await act(async () => { vi.advanceTimersByTime(30000); });

      expect(fetchLocation).not.toHaveBeenCalled();
    });

    it('resumes polling and clears banner when online event fires during active session', async () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });
      act(() => { result.current.startSession(); });

      act(() => { window.dispatchEvent(new Event('offline')); });
      expect(result.current.networkBanner).toBe('No network connection');

      // Come back online
      act(() => { window.dispatchEvent(new Event('online')); });

      expect(result.current.networkBanner).toBeNull();
      expect(result.current.session.status).toBe('tracking');

      // Polling should resume at next interval
      await act(async () => { vi.advanceTimersByTime(10000); });
      expect(fetchLocation).toHaveBeenCalledTimes(1);
    });

    it('online event does not restore tracking status when session is not active', () => {
      const { result } = renderHook(() => useTracking());

      // Simulate going offline then online without an active session
      act(() => { window.dispatchEvent(new Event('offline')); });
      expect(result.current.session.status).toBe('no-network');

      act(() => { window.dispatchEvent(new Event('online')); });

      // Without an active session the online handler does NOT set status to 'tracking'
      expect(result.current.session.status).not.toBe('tracking');
    });
  });

  // ─── canStart validation (Req 6.1) ───────────────────────────────────────

  describe('canStart reflects input validity (Req 6.1)', () => {
    it('canStart is false with empty phone input (default state)', () => {
      const { result } = renderHook(() => useTracking());
      expect(result.current.canStart).toBe(false);
    });

    it('canStart is false with invalid phone number', () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('not-a-phone'); });

      expect(result.current.canStart).toBe(false);
    });

    it('canStart is true with a valid E.164 phone number', () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });

      expect(result.current.canStart).toBe(true);
    });

    it('canStart is false in GPS mode with empty lat/lng', () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setMode('gps'); });

      expect(result.current.canStart).toBe(false);
    });

    it('canStart is false in GPS mode with only lat provided', () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setMode('gps'); });
      act(() => { result.current.setGpsInput('lat', '45'); });

      expect(result.current.canStart).toBe(false);
    });

    it('canStart is false in GPS mode with out-of-range lat', () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setMode('gps'); });
      act(() => { result.current.setGpsInput('lat', '200'); });
      act(() => { result.current.setGpsInput('lng', '90'); });

      expect(result.current.canStart).toBe(false);
    });

    it('canStart is false in GPS mode with out-of-range lng', () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setMode('gps'); });
      act(() => { result.current.setGpsInput('lat', '45'); });
      act(() => { result.current.setGpsInput('lng', '200'); });

      expect(result.current.canStart).toBe(false);
    });

    it('canStart is true in GPS mode with valid lat and lng', () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setMode('gps'); });
      act(() => { result.current.setGpsInput('lat', '45'); });
      act(() => { result.current.setGpsInput('lng', '90'); });

      expect(result.current.canStart).toBe(true);
    });

    it('canStart becomes false again after clearing a valid phone input', () => {
      const { result } = renderHook(() => useTracking());

      act(() => { result.current.setPhoneInput('+12345678'); });
      expect(result.current.canStart).toBe(true);

      act(() => { result.current.setPhoneInput(''); });
      expect(result.current.canStart).toBe(false);
    });

    it('startSession does nothing when canStart is false', () => {
      const { result } = renderHook(() => useTracking());

      // phoneInput is empty → canStart is false
      act(() => { result.current.startSession(); });

      expect(result.current.session.isActive).toBe(false);
      expect(fetchLocation).not.toHaveBeenCalled();
    });
  });
});
