import { describe, it, expect } from 'vitest';
import { sessionReducer } from '../sessionReducer.js';
import { createSession, createLocationRecord } from '../models.js';

const makeRecord = (lat, lng, timestamp) => createLocationRecord(lat, lng, timestamp);

const activeSession = () => ({
  ...createSession('phone'),
  isActive: true,
  status: 'tracking',
});

describe('sessionReducer unit tests', () => {
  // Requirements: 5.2
  describe('UPDATE_LOCATION', () => {
    it('appends a new record to history', () => {
      const state = activeSession();
      const record = makeRecord(10, 20, 1000);
      const next = sessionReducer(state, { type: 'UPDATE_LOCATION', payload: record });

      expect(next.history).toHaveLength(1);
      expect(next.history[0]).toEqual(record);
    });

    it('appends to existing history', () => {
      const first = makeRecord(1, 2, 1000);
      const second = makeRecord(3, 4, 2000);
      let state = activeSession();
      state = sessionReducer(state, { type: 'UPDATE_LOCATION', payload: first });
      state = sessionReducer(state, { type: 'UPDATE_LOCATION', payload: second });

      expect(state.history).toHaveLength(2);
      expect(state.history[1]).toEqual(second);
    });

    it('updates lastUpdated to the record timestamp', () => {
      const record = makeRecord(10, 20, 9999);
      const next = sessionReducer(activeSession(), { type: 'UPDATE_LOCATION', payload: record });
      expect(next.lastUpdated).toBe(9999);
    });

    // Requirements: 7.3
    it('caps history at 50 entries when adding the 51st record', () => {
      let state = activeSession();

      // Add 50 records
      for (let i = 0; i < 50; i++) {
        state = sessionReducer(state, {
          type: 'UPDATE_LOCATION',
          payload: makeRecord(i, i, i),
        });
      }
      expect(state.history).toHaveLength(50);

      // Add the 51st record
      const newest = makeRecord(99, 99, 9999);
      state = sessionReducer(state, { type: 'UPDATE_LOCATION', payload: newest });

      expect(state.history).toHaveLength(50);
    });

    it('drops the oldest entry when capped at 50', () => {
      let state = activeSession();

      // Fill with records timestamped 0..49
      for (let i = 0; i < 50; i++) {
        state = sessionReducer(state, {
          type: 'UPDATE_LOCATION',
          payload: makeRecord(i, i, i),
        });
      }

      const newest = makeRecord(99, 99, 9999);
      state = sessionReducer(state, { type: 'UPDATE_LOCATION', payload: newest });

      // Oldest (timestamp 0) should be gone; newest should be last
      expect(state.history[0].timestamp).toBe(1);
      expect(state.history[49]).toEqual(newest);
    });
  });

  // Requirements: 6.4
  describe('STOP_SESSION', () => {
    it('sets isActive to false', () => {
      const state = activeSession();
      const next = sessionReducer(state, { type: 'STOP_SESSION' });
      expect(next.isActive).toBe(false);
    });

    it('sets status to idle', () => {
      const state = activeSession();
      const next = sessionReducer(state, { type: 'STOP_SESSION' });
      expect(next.status).toBe('idle');
    });

    it('preserves history after stopping', () => {
      let state = activeSession();
      const record = makeRecord(10, 20, 1000);
      state = sessionReducer(state, { type: 'UPDATE_LOCATION', payload: record });

      const stopped = sessionReducer(state, { type: 'STOP_SESSION' });

      expect(stopped.history).toHaveLength(1);
      expect(stopped.history[0]).toEqual(record);
    });

    it('preserves full history of 50 entries after stopping', () => {
      let state = activeSession();
      for (let i = 0; i < 50; i++) {
        state = sessionReducer(state, {
          type: 'UPDATE_LOCATION',
          payload: makeRecord(i, i, i),
        });
      }

      const stopped = sessionReducer(state, { type: 'STOP_SESSION' });
      expect(stopped.history).toHaveLength(50);
    });
  });

  // Requirements: 7.3 (network status)
  describe('SET_NETWORK_STATUS', () => {
    it('sets status to no-network', () => {
      const state = activeSession();
      const next = sessionReducer(state, { type: 'SET_NETWORK_STATUS', payload: 'no-network' });
      expect(next.status).toBe('no-network');
    });

    it('sets status to tracking when back online', () => {
      const state = { ...activeSession(), status: 'no-network' };
      const next = sessionReducer(state, { type: 'SET_NETWORK_STATUS', payload: 'tracking' });
      expect(next.status).toBe('tracking');
    });

    it('clears updateError when status is not no-network', () => {
      const state = { ...activeSession(), updateError: true };
      const next = sessionReducer(state, { type: 'SET_NETWORK_STATUS', payload: 'tracking' });
      expect(next.updateError).toBe(false);
    });

    it('preserves updateError when status is no-network', () => {
      const state = { ...activeSession(), updateError: true };
      const next = sessionReducer(state, { type: 'SET_NETWORK_STATUS', payload: 'no-network' });
      expect(next.updateError).toBe(true);
    });
  });
});
