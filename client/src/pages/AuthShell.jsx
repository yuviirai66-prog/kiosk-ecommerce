// Shared two-panel layout for login / register / forgot / reset
export default function AuthShell({ headline, sub, children }) {
  return (
    <div className="auth page">
      <div className="auth-art">
        <div className="blob a" />
        <div className="blob b" />
        <span className="hand" style={{ color: 'var(--butter)', position: 'relative' }}>welcome to kiosk</span>
        <h2 style={{ position: 'relative' }}>{headline}</h2>
        <p style={{ position: 'relative', marginTop: '1rem', opacity: 0.92, fontSize: '1.15rem' }}>{sub}</p>
      </div>
      <div className="auth-form">{children}</div>
    </div>
  );
}
