import { useEffect, useRef, useState } from 'react';
import { BarChart2, Trash2 } from 'lucide-react';

function getStatusColorClass(status) {
  if (status === 200 || status === 201) return 'text-green';
  if (status === 429) return 'text-amber';
  return 'text-red';
}

export default function LiveLogsCard({
  logs,
  onFetchStats,
  onDeleteCode,
  activeStats,
  isBusy,
}) {
  const [shortCode, setShortCode] = useState('');
  const [tailEnabled, setTailEnabled] = useState(true);
  const streamRef = useRef(null);

  useEffect(() => {
    if (tailEnabled && streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [logs, tailEnabled]);

  const cleanCode = shortCode.trim();

  const handleStatsSubmit = (e) => {
    e.preventDefault();
    if (cleanCode && !isBusy) {
      onFetchStats(cleanCode);
    }
  };

  return (
    <section className="card" aria-label="Live Logs and Stats Lookup">
      <div className="card-header">
        <span className="card-title">
          <span className="service-dot" />
          <span>Live Logs</span>
        </span>

        <label className="tail-toggle">
          <span>Tail</span>
          <span
            role="switch"
            aria-checked={tailEnabled}
            tabIndex={0}
            className={`toggle-track ${tailEnabled ? 'toggle-track--on' : ''}`}
            onClick={() => setTailEnabled((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setTailEnabled((prev) => !prev);
              }
            }}
          >
            <span className="toggle-thumb" />
          </span>
        </label>
      </div>

      <form className="lookup-bar" onSubmit={handleStatsSubmit}>
        <input
          type="text"
          className="lookup-input"
          placeholder="shortCode (e.g. 740a08)"
          value={shortCode}
          onChange={(e) => setShortCode(e.target.value)}
          aria-label="Short code for stats or deletion"
          spellCheck={false}
          autoComplete="off"
        />
        <button
          type="submit"
          className="btn-secondary"
          disabled={!cleanCode || isBusy}
        >
          <BarChart2 size={13} />
          <span>Stats</span>
        </button>
        <button
          type="button"
          className="btn-danger-outline"
          disabled={!cleanCode || isBusy}
          onClick={() => cleanCode && onDeleteCode(cleanCode)}
        >
          <Trash2 size={13} />
          <span>Delete</span>
        </button>
      </form>

      {activeStats && (
        <div className="stats-banner">
          <span className="stats-banner-code">/{activeStats.shortCode}</span>
          <span className="stats-banner-url" title={activeStats.longUrl}>
            {activeStats.longUrl}
          </span>
          <span className="stats-banner-clicks">
            {activeStats.clicks} {activeStats.clicks === 1 ? 'click' : 'clicks'}
          </span>
        </div>
      )}

      <div className="log-stream" ref={streamRef}>
        {logs.length === 0 ? (
          <div className="log-empty">
            No API requests recorded yet. Shorten a URL or look up a shortCode above.
          </div>
        ) : (
          logs.map((entry) => (
            <div key={entry.id} className="log-row">
              <span className="log-time">{entry.time}</span>
              <span className="log-method">{entry.method}</span>
              <span className="log-path" title={entry.path}>
                {entry.path}
              </span>
              <span className={`log-status ${getStatusColorClass(entry.status)}`}>
                {entry.status === 0 ? 'ERR' : entry.status} ({entry.latencyMs}ms)
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

