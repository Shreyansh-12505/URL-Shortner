import { Trash2 } from 'lucide-react';

export default function Header({ onClearSession }) {
  return (
    <header className="top-header">
      <div className="brand">
        <span className="brand-icon" aria-hidden="true">
          &gt;_
        </span>
        <span className="brand-title">ShortCLI</span>
      </div>

      <div className="header-actions">
        <div className="live-badge" title="Console connected">
          <span className="pulse-dot" />
          <span>Live</span>
        </div>
        <button
          type="button"
          className="icon-btn-subtle"
          onClick={onClearSession}
          title="Clear session logs & counters"
          aria-label="Clear session logs & counters"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </header>
  );
}

