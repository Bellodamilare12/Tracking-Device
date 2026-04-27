import { useState, useEffect } from 'react';

/**
 * Renders a dismissible (or persistent) status banner.
 *
 * Used for:
 *  - "No network connection" (persistent=true)  — Req 8.2, 8.3
 *  - "Update failed" (persistent=false)          — Req 5.3, 8.1
 *
 * @param {{ message: string|null, persistent: boolean }} props
 */
export default function StatusBanner({ message, persistent }) {
  const [dismissed, setDismissed] = useState(false);

  // Reset dismissed state whenever the message changes
  useEffect(() => {
    setDismissed(false);
  }, [message]);

  if (!message || dismissed) return null;

  return (
    <div
      role="status"
      className={`status-banner ${persistent ? 'banner-persistent' : 'banner-transient'}`}
    >
      <span>{message}</span>
      {!persistent && (
        <button
          className="banner-dismiss"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
        >
          ✕
        </button>
      )}
    </div>
  );
}
