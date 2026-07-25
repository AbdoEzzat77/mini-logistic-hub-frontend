export function RealtimeToast({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div aria-live="polite" className="realtime-toast" role="status">
      <div>
        <strong>Live shipment update</strong>
        <p>{message}</p>
      </div>
      <button
        aria-label="Dismiss notification"
        className="realtime-toast-close"
        onClick={onDismiss}
        title="Dismiss notification"
        type="button"
      >
        &times;
      </button>
    </div>
  );
}
