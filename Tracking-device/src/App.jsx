import './App.css';
import { useTracking } from './hooks/useTracking.js';
import TrackingModeSelector from './components/TrackingModeSelector.jsx';
import PhoneInputForm from './components/PhoneInputForm.jsx';
import GPSInputForm from './components/GPSInputForm.jsx';
import SessionControls from './components/SessionControls.jsx';
import StatusBanner from './components/StatusBanner.jsx';
import MapView from './components/MapView.jsx';
import TrackingHistoryList from './components/TrackingHistoryList.jsx';

export default function App() {
  const {
    session,
    mode,
    setMode,
    phoneInput,
    setPhoneInput,
    gpsInput,
    setGpsInput,
    errors,
    canStart,
    startSession,
    stopSession,
    networkBanner,
  } = useTracking();

  const lastEntry = session.history.length > 0 ? session.history[session.history.length - 1] : null;
  const mapCenter = lastEntry ? [lastEntry.lat, lastEntry.lng] : null;
  const polyline = session.history.map((r) => [r.lat, r.lng]);

  const gpsUnsupported = mode === 'gps' && typeof navigator !== 'undefined' && !navigator.geolocation;

  return (
    <div className="app">
      {/* Persistent network banner */}
      <StatusBanner message={networkBanner} persistent={true} />

      <header className="app-header">
        <h1>Tracking Device</h1>
      </header>

      <main className="app-main">
        {/* Left panel: controls */}
        <section className="panel panel-controls">
          <TrackingModeSelector mode={mode} onChange={setMode} />

          {mode === 'phone' && (
            <PhoneInputForm
              value={phoneInput}
              onChange={setPhoneInput}
              error={errors.phone}
            />
          )}

          {mode === 'gps' && (
            <>
              {gpsUnsupported && (
                <p className="info-msg">GPS is not supported in the current browser.</p>
              )}
              <GPSInputForm
                lat={gpsInput.lat}
                lng={gpsInput.lng}
                onLatChange={(v) => setGpsInput('lat', v)}
                onLngChange={(v) => setGpsInput('lng', v)}
                latError={errors.lat}
                lngError={errors.lng}
              />
            </>
          )}

          <SessionControls
            isTracking={session.isActive}
            canStart={canStart}
            onStart={startSession}
            onStop={stopSession}
          />

          {/* Non-persistent update error banner */}
          <StatusBanner
            message={session.updateError ? 'Update failed — retrying at next interval' : null}
            persistent={false}
          />

          {session.isActive && session.lastUpdated && (
            <p className="last-updated">
              Last updated: {new Date(session.lastUpdated).toLocaleTimeString()}
            </p>
          )}

          <div className="history-panel">
            <h2>Location History</h2>
            <TrackingHistoryList entries={session.history} />
          </div>
        </section>

        {/* Right panel: map */}
        <section className="panel panel-map">
          <MapView
            center={mapCenter}
            marker={mapCenter}
            polyline={polyline}
          />
        </section>
      </main>
    </div>
  );
}
