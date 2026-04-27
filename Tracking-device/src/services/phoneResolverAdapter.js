import { createLocationRecord } from '../models.js';

// Seed location: Abuja, Nigeria
const SEED_LAT = 9.0765;
const SEED_LNG = 7.3986;

// Max jitter in degrees (~1km)
const JITTER = 0.01;

/**
 * Resolves a phone number to a LocationRecord.
 * Returns a fixed seed location with small random jitter to simulate movement.
 * @param {string} phoneNumber - E.164 formatted phone number
 * @returns {Promise<import('../models.js').LocationRecord>}
 */
export async function resolvePhone(phoneNumber) {
  // Simulate network delay (300–900ms)
  const delay = 300 + Math.random() * 600;
  await new Promise((resolve) => setTimeout(resolve, delay));

  const lat = SEED_LAT + (Math.random() * 2 - 1) * JITTER;
  const lng = SEED_LNG + (Math.random() * 2 - 1) * JITTER;

  return createLocationRecord(lat, lng, Date.now());
}
