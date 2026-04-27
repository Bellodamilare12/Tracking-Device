import { render, screen, within } from '@testing-library/react';
import TrackingHistoryList from '../components/TrackingHistoryList';

function makeEntry(lat, lng, timestamp) {
  return { lat, lng, timestamp };
}

describe('TrackingHistoryList', () => {
  it('renders empty state when entries is empty', () => {
    render(<TrackingHistoryList entries={[]} />);
    expect(screen.getByText(/no location history/i)).toBeInTheDocument();
  });

  it('renders empty state when entries is undefined', () => {
    render(<TrackingHistoryList entries={undefined} />);
    expect(screen.getByText(/no location history/i)).toBeInTheDocument();
  });

  it('renders a <ul> with one <li> per entry', () => {
    const entries = [
      makeEntry(10, 20, 1000000),
      makeEntry(11, 21, 2000000),
    ];
    render(<TrackingHistoryList entries={entries} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
  });

  it('displays entries in reverse-chronological order (most recent first)', () => {
    const entries = [
      makeEntry(10, 20, 1000000),
      makeEntry(11, 21, 2000000),
      makeEntry(12, 22, 3000000),
    ];
    render(<TrackingHistoryList entries={entries} />);
    const items = screen.getAllByRole('listitem');
    // Most recent (timestamp 3000000) should be first
    expect(items[0]).toHaveTextContent('12.00000');
    expect(items[1]).toHaveTextContent('11.00000');
    expect(items[2]).toHaveTextContent('10.00000');
  });

  it('shows latitude and longitude formatted to 5 decimal places', () => {
    const entries = [makeEntry(48.12345678, -122.9876543, Date.now())];
    render(<TrackingHistoryList entries={entries} />);
    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent('48.12346');
    expect(item).toHaveTextContent('-122.98765');
  });

  it('caps display to 50 entries when more than 50 are provided', () => {
    const entries = Array.from({ length: 60 }, (_, i) =>
      makeEntry(i, i, i * 1000)
    );
    render(<TrackingHistoryList entries={entries} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(50);
  });

  it('shows the 50 most recent entries when capped', () => {
    const entries = Array.from({ length: 60 }, (_, i) =>
      makeEntry(i, i, i * 1000)
    );
    render(<TrackingHistoryList entries={entries} />);
    const items = screen.getAllByRole('listitem');
    // Most recent is entry index 59 (lat=59), oldest shown is index 10 (lat=10)
    expect(items[0]).toHaveTextContent('59.00000');
    expect(items[49]).toHaveTextContent('10.00000');
  });

  it('renders exactly 50 entries when exactly 50 are provided', () => {
    const entries = Array.from({ length: 50 }, (_, i) =>
      makeEntry(i, i, i * 1000)
    );
    render(<TrackingHistoryList entries={entries} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(50);
  });
});
