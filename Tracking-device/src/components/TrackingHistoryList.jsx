/**
 * @param {{ entries: import('../models.js').LocationRecord[] }} props
 */
export default function TrackingHistoryList({ entries }) {
  if (!entries || entries.length === 0) {
    return <p className="history-empty">No location history yet.</p>;
  }

  // Cap to last 50 entries, then reverse for reverse-chronological display
  const last50 = entries.slice(-50);
  const reversed = [...last50].reverse();

  return (
    <ul className="history-list">
      {reversed.map((entry, i) => (
        <li key={`${entry.timestamp}-${i}`} className="history-item">
          <span className="history-time">
            {new Date(entry.timestamp).toLocaleString()}
          </span>
          <span className="history-coords">
            {entry.lat.toFixed(5)}, {entry.lng.toFixed(5)}
          </span>
        </li>
      ))}
    </ul>
  );
}
