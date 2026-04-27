import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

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

import TrackingModeSelector from '../components/TrackingModeSelector';
import SessionControls from '../components/SessionControls';
import StatusBanner from '../components/StatusBanner';
import TrackingHistoryList from '../components/TrackingHistoryList';
import MapView from '../components/MapView';

// ---------------------------------------------------------------------------
// TrackingModeSelector
// ---------------------------------------------------------------------------
describe('TrackingModeSelector', () => {
  it('calls onChange with "gps" when GPS radio is selected', () => {
    const onChange = vi.fn();
    render(<TrackingModeSelector mode="phone" onChange={onChange} />);
    fireEvent.click(screen.getByDisplayValue('gps'));
    expect(onChange).toHaveBeenCalledWith('gps');
  });

  it('calls onChange with "phone" when Phone radio is selected', () => {
    const onChange = vi.fn();
    render(<TrackingModeSelector mode="gps" onChange={onChange} />);
    fireEvent.click(screen.getByDisplayValue('phone'));
    expect(onChange).toHaveBeenCalledWith('phone');
  });

  it('marks the current mode radio as checked', () => {
    render(<TrackingModeSelector mode="phone" onChange={vi.fn()} />);
    expect(screen.getByDisplayValue('phone')).toBeChecked();
    expect(screen.getByDisplayValue('gps')).not.toBeChecked();
  });
});

// ---------------------------------------------------------------------------
// SessionControls
// ---------------------------------------------------------------------------
describe('SessionControls', () => {
  it('"Start Tracking" is disabled when canStart is false', () => {
    render(
      <SessionControls isTracking={false} canStart={false} onStart={vi.fn()} onStop={vi.fn()} />
    );
    expect(screen.getByRole('button', { name: /start tracking/i })).toBeDisabled();
  });

  it('"Start Tracking" is enabled when canStart is true', () => {
    render(
      <SessionControls isTracking={false} canStart={true} onStart={vi.fn()} onStop={vi.fn()} />
    );
    expect(screen.getByRole('button', { name: /start tracking/i })).not.toBeDisabled();
  });

  it('"Stop Tracking" renders when isTracking is true', () => {
    render(
      <SessionControls isTracking={true} canStart={true} onStart={vi.fn()} onStop={vi.fn()} />
    );
    expect(screen.getByRole('button', { name: /stop tracking/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /start tracking/i })).toBeNull();
  });

  it('calls onStart when "Start Tracking" is clicked', () => {
    const onStart = vi.fn();
    render(
      <SessionControls isTracking={false} canStart={true} onStart={onStart} onStop={vi.fn()} />
    );
    fireEvent.click(screen.getByRole('button', { name: /start tracking/i }));
    expect(onStart).toHaveBeenCalledOnce();
  });

  it('calls onStop when "Stop Tracking" is clicked', () => {
    const onStop = vi.fn();
    render(
      <SessionControls isTracking={true} canStart={true} onStart={vi.fn()} onStop={onStop} />
    );
    fireEvent.click(screen.getByRole('button', { name: /stop tracking/i }));
    expect(onStop).toHaveBeenCalledOnce();
  });
});

// ---------------------------------------------------------------------------
// StatusBanner
// ---------------------------------------------------------------------------
describe('StatusBanner', () => {
  it('renders the message when provided', () => {
    render(<StatusBanner message="Update failed" persistent={false} />);
    expect(screen.getByText('Update failed')).toBeInTheDocument();
  });

  it('dismiss button hides the banner when persistent is false', () => {
    render(<StatusBanner message="Update failed" persistent={false} />);
    fireEvent.click(screen.getByRole('button', { name: /dismiss/i }));
    expect(screen.queryByText('Update failed')).toBeNull();
  });

  it('no dismiss button when persistent is true', () => {
    render(<StatusBanner message="No network connection" persistent={true} />);
    expect(screen.queryByRole('button', { name: /dismiss/i })).toBeNull();
  });

  it('renders nothing when message is null', () => {
    const { container } = render(<StatusBanner message={null} persistent={false} />);
    expect(container.firstChild).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// TrackingHistoryList
// ---------------------------------------------------------------------------
describe('TrackingHistoryList', () => {
  it('renders nothing (empty state) when entries is empty', () => {
    render(<TrackingHistoryList entries={[]} />);
    expect(screen.getByText(/no location history/i)).toBeInTheDocument();
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('renders entries in reverse-chronological order', () => {
    const entries = [
      { lat: 10, lng: 20, timestamp: 1000 },
      { lat: 11, lng: 21, timestamp: 2000 },
      { lat: 12, lng: 22, timestamp: 3000 },
    ];
    render(<TrackingHistoryList entries={entries} />);
    const items = screen.getAllByRole('listitem');
    // Most recent (lat 12) should appear first
    expect(items[0]).toHaveTextContent('12.00000');
    expect(items[2]).toHaveTextContent('10.00000');
  });
});

// ---------------------------------------------------------------------------
// MapView
// ---------------------------------------------------------------------------
describe('MapView', () => {
  it('renders without crashing when center is null', () => {
    render(<MapView center={null} marker={null} polyline={[]} />);
    expect(screen.getByTestId('map-container')).toBeInTheDocument();
  });

  it('renders a marker when center and marker are provided', () => {
    render(<MapView center={[51.5, -0.1]} marker={[51.5, -0.1]} polyline={[]} />);
    expect(screen.getByTestId('map-marker')).toBeInTheDocument();
  });

  it('does not render a marker when marker is null', () => {
    render(<MapView center={null} marker={null} polyline={[]} />);
    expect(screen.queryByTestId('map-marker')).toBeNull();
  });
});
