/**
 * @param {{ value: string, onChange: (v: string) => void, error: string|null }} props
 */
export default function PhoneInputForm({ value, onChange, error }) {
  return (
    <div className="input-group">
      <label htmlFor="phone-input">Phone Number (E.164 format, e.g. +2348012345678)</label>
      <input
        id="phone-input"
        type="tel"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="+2348012345678"
        className={error ? 'input-error' : ''}
      />
      {error && <span className="error-msg">{error}</span>}
    </div>
  );
}
