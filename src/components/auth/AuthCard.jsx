export function AuthCard({ children, footer, subtitle, title }) {
  return (
    <section className="auth-card" aria-labelledby="auth-title">
      <div className="auth-card-header">
        <p className="eyebrow">Secure dispatch access</p>
        <h1 id="auth-title">{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
      <div className="auth-footer">{footer}</div>
    </section>
  );
}
