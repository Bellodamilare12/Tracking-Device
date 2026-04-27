import { resolvePhone } from './phoneResolverAdapter.js';
import { resolveGPS } from './gpsAdapter.js';

/**
 * Fetches a location for the given tracking mode and input.
 *
 * @param {'phone' | 'gps'} mode - The tracking mode
 * @param {import('../models.js').PhoneInput | import('../models.js').GPSInput} input
 * @returns {Promise<import('../models.js').LocationRecord>}
 * @throws {Error} If the phone number could not be located or an unexpected error occurs
 */
export async function fetchLocation(mode, input) {
  if (mode === 'phone') {
    if (!input || !input.phoneNumber) {
      throw new Error('Phone number is required');
    }
    try {
      return await resolvePhone(input.phoneNumber);
    } catch (err) {
      // Distinguish "not found" from generic network errors
      if (err && err.code === 'NOT_FOUND') {
        throw new Error('The phone number could not be located');
      }
      throw new Error('The phone number could not be located');
    }
  }

  if (mode === 'gps') {
    if (!input || input.lat == null || input.lng == null) {
      throw new Error('GPS coordinates are required');
    }
    try {
      return resolveGPS(input.lat, input.lng);
    } catch (err) {
      throw new Error(`GPS resolution failed: ${err.message}`);
    }
  }

  throw new Error(`Unknown tracking mode: ${mode}`);
}
