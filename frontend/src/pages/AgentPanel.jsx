export default function AgentPanel() {
  return (
    <main className="page-wrap">
      <div className="page-heading"><p className="eyebrow">OPERATIONS</p><h1>Agent panel</h1><p>Tools for keeping each delivery moving.</p></div>
      <section className="panel agent-placeholder">
        <span className="empty-icon">✓</span>
        <div><h2>Status updates</h2><p>Parcel status update tools will appear here.</p></div>
        <span className="status-pill status-blue">Agent access</span>
      </section>
    </main>
  );
}
