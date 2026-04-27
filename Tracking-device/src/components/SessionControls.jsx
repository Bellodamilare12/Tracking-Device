/**
 * @param {{ isTracking: boolean, canStart: boolean, onStart: () => void, onStop: () => void }} props
 */
export default function SessionControls({ isTracking, canStart, onStart, onStop }) {
  if (isTracking) {
    return (
      <button className="btn btn-stop" onClick={onStop}>
        ⏹ Stop Tracking
      </button>
    );
  }
  return (
    <button className="btn btn-start" onClick={onStart} disabled={!canStart}>
      ▶ Start Tracking
    </button>
  );
}
