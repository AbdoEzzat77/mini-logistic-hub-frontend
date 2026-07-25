export function AuthStatus({ message, tone = 'error' }) {
  if (!message) {
    return null;
  }

  return (
    <p className={`auth-status auth-status-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {message}
    </p>
  );
}
