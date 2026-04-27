/**
 * @typedef {Object} LocationRecord
 * @property {number} lat - Latitude in range [-90, 90]
 * @property {number} lng - Longitude in range [-180, 180]
 * @property {number} timestamp - Unix milliseconds (Date.now())
 */

/**
 * @typedef {Object} TrackingSession
 * @property {'phone'|'gps'} mode - Active tracking mode
 * @property {boolean} isActive - Whether the session is currently running
 * @property {LocationRecord[]} history - Time-ordered location records, max 50 entries
 * @property {number|null} lastUpdated - Timestamp of most recent successful update
 * @property {'idle'|'tracking'|'error'|'no-network'} status - Current session status
 * @property {boolean} updateError - True when the last poll failed
 */

/**
 * @typedef {Object} PhoneInput
 * @property {string} phoneNumber - Phone number in E.164 format
 */

/**
 * @typedef {Object} GPSInput
 * @property {number} lat - Latitude in range [-90, 90]
 * @property {number} lng - Longitude in range [-180, 180]
 */

/**
 * Creates a LocationRecord.
 * @param {number} lat
 * @param {number} lng
 * @param {number} timestamp
 * @returns {LocationRecord}
 */
export function createLocationRecord(lat, lng, timestamp) {
  return { lat, lng, timestamp };
}

/**
 * Creates the initial TrackingSession for the given mode.
 * @param {'phone'|'gps'} mode
 * @returns {TrackingSession}
 */
export function createSession(mode) {
  return {
    mode,
    isActive: false,
    history: [],
    lastUpdated: null,
    status: 'idle',
    updateError: false,
  };
}
