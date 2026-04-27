import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchLocation } from '../services/locationService.js';

// Validates: Requirements 2.4, 3.5
vi.mock('../services/phoneResolverAdapter.js');
vi.mock('../services/gpsAdapter.js');

import { resolvePhone } from '../services/phoneResolverAdapter.js';
import { resolveGPS } from '../services/gpsAdapter.js';

const mockLocationRecord = { lat: 51.5074, lng: -0.1278, timestamp: 1700000000000 };

beforeEach(() => {
  vi.resetAllMocks();
});

describe('fetchLocation – phone mode', () => {
  it('calls resolvePhone with the phone number and returns a valid LocationRecord', async () => {
    resolvePhone.mockResolvedValue(mockLocationRecord);

    const result = await fetchLocation('phone', { phoneNumber: '+12345678901' });

    expect(resolvePhone).toHaveBeenCalledWith('+12345678901');
    expect(result).toEqual(mockLocationRecord);
    expect(typeof result.lat).toBe('number');
    expect(typeof result.lng).toBe('number');
    expect(typeof result.timestamp).toBe('number');
  });

  it('throws when the phone adapter throws', async () => {
    resolvePhone.mockRejectedValue(new Error('network failure'));

    await expect(
      fetchLocation('phone', { phoneNumber: '+12345678901' })
    ).rejects.toThrow('The phone number could not be located');
  });

  it('throws when phoneNumber is missing from input', async () => {
    await expect(fetchLocation('phone', {})).rejects.toThrow('Phone number is required');
  });
});

describe('fetchLocation – GPS mode', () => {
  it('calls resolveGPS with lat/lng and returns a valid LocationRecord', async () => {
    resolveGPS.mockReturnValue(mockLocationRecord);

    const result = await fetchLocation('gps', { lat: 51.5074, lng: -0.1278 });

    expect(resolveGPS).toHaveBeenCalledWith(51.5074, -0.1278);
    expect(result).toEqual(mockLocationRecord);
    expect(typeof result.lat).toBe('number');
    expect(typeof result.lng).toBe('number');
    expect(typeof result.timestamp).toBe('number');
  });

  it('throws when the GPS adapter throws', async () => {
    resolveGPS.mockImplementation(() => { throw new Error('GPS unavailable'); });

    await expect(
      fetchLocation('gps', { lat: 51.5074, lng: -0.1278 })
    ).rejects.toThrow('GPS resolution failed: GPS unavailable');
  });

  it('throws when GPS coordinates are missing from input', async () => {
    await expect(fetchLocation('gps', {})).rejects.toThrow('GPS coordinates are required');
  });
});

describe('fetchLocation – unknown mode', () => {
  it('throws for an unrecognised mode', async () => {
    await expect(fetchLocation('wifi', {})).rejects.toThrow('Unknown tracking mode: wifi');
  });
});
