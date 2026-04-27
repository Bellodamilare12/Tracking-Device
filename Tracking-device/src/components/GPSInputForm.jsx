/**
 * @param {{
 *   lat: string, lng: string,
 *   onLatChange: (v: string) => void, onLngChange: (v: string) => void,
 *   latError: string|null, lngError: string|null
 * }} props
 */
export default function GPSInputForm({ lat, lng, onLatChange, onLngChange, latError, lngError }) {
  return (
    <div className="input-group">
      <div className="gps-row">
        <div className="gps-field">
          <label htmlFor="lat-input">Latitude (−90 to 90)</label>
          <input
            id="lat-input"
            type="number"
            value={lat}
            onChange={(e) => onLatChange(e.target.value)}
            placeholder="e.g. 40.7128"
            step="any"
            className={latError ? 'input-error' : ''}
          />
          {latError && <span className="error-msg">{latError}</span>}
        </div>
        <div className="gps-field">
          <label htmlFor="lng-input">Longitude (−180 to 180)</label>
          <input
            id="lng-input"
            type="number"
            value={lng}
            onChange={(e) => onLngChange(e.target.value)}
            placeholder="e.g. −74.0060"
            step="any"
            className={lngError ? 'input-error' : ''}
          />
          {lngError && <span className="error-msg">{lngError}</span>}
        </div>
      </div>
    </div>
  );
}
