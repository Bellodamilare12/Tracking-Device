import { createLocationRecord } from '../models.js';

/**
 * Resolves GPS coordinates to a LocationRecord.
 * Returns the provided lat/lng with the current timestamp.
 * @param {number} lat - Latitude in range [-90, 90]
 * @param {number} lng - Longitude in range [-180, 180]
 * @returns {import('../models.js').LocationRecord}
 */
export function resolveGPS(lat, lng) {
  return createLocationRecord(lat, lng, Date.now());
}
