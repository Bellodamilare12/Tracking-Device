/**
 * App integration smoke test
 * Validates: Requirements 1.1, 1.2, 6.1
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock react-leaflet and leaflet to avoid DOM/canvas errors in jsdom
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => null,
  Marker: () => <div data-testid="map-marker" />,
  Polyline: () => <div data-testid="map-polyline" />,
  useMap: () => ({ setView: vi.fn(), getZoom: () => 13 }),
}));
vi.mock('leaflet', () => ({
  default: {
    Icon: { Default: { prototype: {}, mergeOptions: vi.fn() } },
  },
}));
vi.mock('leaflet/dist/leaflet.css', () => ({}));

// Mock locationService so no real I/O occurs
vi.mock('../services/locationService.js', () => ({
  fetchLocation: vi.fn().mockResolvedValue({ lat: 10, lng: 20, timestamp: Date.now() }),
}));

import App from '../App.jsx';

describe('App integration smoke test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Req 1.1 / 1.2: mode selector renders both options ──────────────────

  it('renders the mode selector with Phone Number and GPS Coordinates options', () => {
    render(<App />);
    expect(screen.getByDisplayValue('phone')).toBeInTheDocument();
    expect(screen.getByDisplayValue('gps')).toBeInTheDocument();
    // Radio group labels
    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
    expect(screen.getByText('GPS Coordinates')).toBeInTheDocument();
  });

  it('defaults to phone mode — phone input form is visible', () => {
    render(<App />);
    expect(screen.getByDisplayValue('phone')).toBeChecked();
    // The phone input field (id="phone-input") is present
    expect(screen.getByRole('textbox', { name: /phone number/i })).toBeInTheDocument();
  });

  // ── Req 1.2: switching mode shows the correct form ──────────────────────

  it('switching to GPS mode shows lat/lng fields and hides phone input', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByDisplayValue('gps'));

    expect(screen.getByDisplayValue('gps')).toBeChecked();
    expect(screen.getByLabelText(/latitude/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/longitude/i)).toBeInTheDocument();
    // Phone text input should be gone (the radio button stays, but the tel input is removed)
    expect(screen.queryByRole('textbox', { name: /phone number/i })).toBeNull();
  });

  it('switching back to phone mode shows phone input and hides lat/lng fields', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByDisplayValue('gps'));
    await user.click(screen.getByDisplayValue('phone'));

    expect(screen.getByDisplayValue('phone')).toBeChecked();
    expect(screen.getByRole('textbox', { name: /phone number/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/latitude/i)).toBeNull();
    expect(screen.queryByLabelText(/longitude/i)).toBeNull();
  });

  // ── Req 6.1: Start Tracking disabled initially ──────────────────────────

  it('"Start Tracking" is disabled when no input has been entered', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /start tracking/i })).toBeDisabled();
  });

  it('"Start Tracking" is disabled in GPS mode with empty fields', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByDisplayValue('gps'));

    expect(screen.getByRole('button', { name: /start tracking/i })).toBeDisabled();
  });

  // ── Req 6.1: Start Tracking enables after valid input ───────────────────

  it('"Start Tracking" enables after entering a valid E.164 phone number', async () => {
    const user = userEvent.setup();
    render(<App />);

    const phoneInput = screen.getByRole('textbox', { name: /phone number/i });
    await user.type(phoneInput, '+1234567890');

    expect(screen.getByRole('button', { name: /start tracking/i })).not.toBeDisabled();
  });

  it('"Start Tracking" enables after entering valid GPS coordinates', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByDisplayValue('gps'));

    await user.type(screen.getByLabelText(/latitude/i), '45');
    await user.type(screen.getByLabelText(/longitude/i), '90');

    expect(screen.getByRole('button', { name: /start tracking/i })).not.toBeDisabled();
  });

  it('"Start Tracking" remains disabled with an invalid phone number', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /phone number/i }), 'not-a-phone');

    expect(screen.getByRole('button', { name: /start tracking/i })).toBeDisabled();
  });

  it('"Start Tracking" remains disabled with only lat filled in GPS mode', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByDisplayValue('gps'));
    await user.type(screen.getByLabelText(/latitude/i), '45');

    expect(screen.getByRole('button', { name: /start tracking/i })).toBeDisabled();
  });
});
