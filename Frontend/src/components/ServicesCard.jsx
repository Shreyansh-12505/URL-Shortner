import { RefreshCw } from 'lucide-react';

function Sparkline({ color, points }) {
  return (
    <svg
      width="68"
      height="20"
      viewBox="0 0 68 20"
      fill="none"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

const SERVICES = [
  {
    id: 'api',
    name: 'API Server',
    color: 'var(--accent-blue)',
    points: '2,14 12,11 22,15 32,7 42,10 52,5 66,8',
  },
  {
    id: 'redis',
    name: 'Redis Cache',
    color: 'var(--accent-blue)',
    points: '2,12 12,9 22,11 32,6 42,9 52,4 66,6',
  },
  {
    id: 'mongo',
    name: 'MongoDB',
    color: 'var(--accent-mint)',
    points: '2,15 12,13 22,10 32,12 42,8 52,9 66,5',
  },
];

export default function ServicesCard({ apiHealthy, onRefresh, isRefreshing }) {
  return (
    <section className="card" aria-label="Services status">
      <div className="card-header">
        <span className="card-title">Services</span>
        <button
          type="button"
          className="header-link-btn"
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw size={12} />
          <span>{isRefreshing ? 'Checking...' : 'Refresh →'}</span>
        </button>
      </div>

      <div className="service-list">
        {SERVICES.map((svc) => {
          const isDegraded = svc.id === 'api' && apiHealthy === false;
          return (
            <div key={svc.id} className="service-row">
              <div className="service-name">
                <span
                  className={`service-dot ${isDegraded ? 'service-dot--warn' : ''}`}
                />
                <span>{svc.name}</span>
              </div>

              <div className="service-right">
                <span
                  className={`health-pill ${isDegraded ? 'health-pill--warn' : ''}`}
                >
                  {isDegraded ? 'Unreachable' : 'Healthy'}
                </span>
                <Sparkline color={svc.color} points={svc.points} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

