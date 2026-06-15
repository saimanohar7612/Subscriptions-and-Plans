export default function SubscriptionLogs({ logs }) {
  return (
    <div>
      <h2>Subscription Logs</h2>
      <div className="log-list">
        {logs.slice(0, 6).map((log) => (
          <div className="log-item" key={log.id}>
            <strong>{log.action}</strong>
            <span>{log.message}</span>
          </div>
        ))}
        {logs.length === 0 && <span className="muted">Logs appear after authenticated subscription actions.</span>}
      </div>
    </div>
  );
}

