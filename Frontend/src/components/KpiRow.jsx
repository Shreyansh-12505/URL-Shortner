export default function KpiRow({ totalLinks, lastLatency, totalClicks }) {
  return (
    <section className="kpi-row" aria-label="Session metrics">
      <div className="kpi-card">
        <span className="kpi-label">
          Total Links
          <span className="kpi-dot" />
        </span>
        <span className="kpi-value">{totalLinks}</span>
      </div>

      <div className="kpi-card">
        <span className="kpi-label">Last Latency</span>
        <span className="kpi-value">
          {lastLatency !== null ? `${lastLatency}ms` : '--'}
        </span>
      </div>

      <div className="kpi-card">
        <span className="kpi-label">Total Clicks</span>
        <span className="kpi-value">{totalClicks}</span>
      </div>
    </section>
  );
}

