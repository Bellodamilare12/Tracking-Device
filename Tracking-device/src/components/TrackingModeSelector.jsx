/**
 * TrackingModeSelector
 *
 * Renders two radio buttons for selecting the tracking mode.
 * Switching mode calls onChange(mode), which allows the parent to reset
 * validation errors (Requirements 1.1, 1.2, 1.3).
 *
 * @param {{ mode: 'phone'|'gps', onChange: (mode: 'phone'|'gps') => void }} props
 */
export default function TrackingModeSelector({ mode, onChange }) {
  return (
    <div className="mode-selector" role="radiogroup" aria-label="Tracking mode">
      <label className={`mode-option${mode === 'phone' ? ' active' : ''}`}>
        <input
          type="radio"
          name="trackingMode"
          value="phone"
          checked={mode === 'phone'}
          onChange={() => onChange('phone')}
        />
        Phone Number
      </label>
      <label className={`mode-option${mode === 'gps' ? ' active' : ''}`}>
        <input
          type="radio"
          name="trackingMode"
          value="gps"
          checked={mode === 'gps'}
          onChange={() => onChange('gps')}
        />
        GPS Coordinates
      </label>
    </div>
  );
}
