export function RealtimeStatus({ connectionError, isConnected }) {
  const label = isConnected ? 'Live updates connected' : 'Live updates disconnected';

  return (
    <span
      className={`realtime-status ${isConnected ? 'is-connected' : 'is-disconnected'}`}
      title={connectionError || label}
    >
      <span aria-hidden="true" className="realtime-status-dot" />
      {label}
    </span>
  );
}
