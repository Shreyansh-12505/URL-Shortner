import { useState } from 'react';
import { Copy, Check, ExternalLink, Trash2, CornerDownLeft } from 'lucide-react';

export default function TerminalCard({
  longUrl,
  onChangeUrl,
  onShorten,
  onDeleteShortCode,
  isLoading,
  lastCreated,
  terminalStatus,
}) {
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isLoading) {
      onShorten();
    }
  };

  const handleCopy = async () => {
    if (!lastCreated?.shortUrl) return;
    try {
      await navigator.clipboard.writeText(lastCreated.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in insecure contexts; ignore silently
    }
  };

  const renderStatusLine = () => {
    if (!terminalStatus) {
      return (
        <span className="text-muted">
          &gt; Waiting for input...
        </span>
      );
    }
    if (terminalStatus.type === 'warning') {
      return <span className="text-amber">&gt; {terminalStatus.message}</span>;
    }
    if (terminalStatus.type === 'error') {
      return <span className="text-red">&gt; {terminalStatus.message}</span>;
    }
    return <span className="text-green">&gt; {terminalStatus.message}</span>;
  };

  return (
    <section className="card" aria-label="URL Shortener Terminal">
      <form onSubmit={handleSubmit}>
        <div className="terminal-well">
          {/* Line 1: Ready message */}
          <div className="terminal-line">
            <span className="terminal-gutter">1</span>
            <div className="terminal-content">
              <span className="text-green">Ready to shorten links.</span>
            </div>
          </div>

          {/* Line 2: Input prompt */}
          <div className="terminal-line terminal-line--input">
            <span className="terminal-gutter">2</span>
            <div className="terminal-content">
              <span className="terminal-prompt-char">&gt;</span>
              <input
                type="url"
                className="terminal-input"
                placeholder="https://example.com/very/long/path"
                value={longUrl}
                onChange={(e) => onChangeUrl(e.target.value)}
                aria-label="Long URL to shorten"
                disabled={isLoading}
                autoComplete="off"
                spellCheck={false}
              />
            </div>
          </div>

          {/* Line 3: Generated short link */}
          <div className="terminal-line">
            <span className="terminal-gutter">3</span>
            <div className="terminal-content">
              {lastCreated?.shortUrl ? (
                <>
                  <a
                    href={lastCreated.shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="short-link-anchor"
                  >
                    {lastCreated.shortUrl}
                  </a>
                  <span className="short-link-actions">
                    <button
                      type="button"
                      className={`mini-action-btn ${copied ? 'mini-action-btn--copied' : ''}`}
                      onClick={handleCopy}
                      title="Copy short URL"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copied ? 'Copied!' : 'Copy'}</span>
                    </button>
                    <a
                      href={lastCreated.shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mini-action-btn"
                      title="Open short URL"
                    >
                      <ExternalLink size={12} />
                      <span>Open</span>
                    </a>
                    <button
                      type="button"
                      className="mini-action-btn mini-action-btn--danger"
                      onClick={() => onDeleteShortCode(lastCreated.shortCode)}
                      title="Delete short URL"
                    >
                      <Trash2 size={12} />
                    </button>
                  </span>
                </>
              ) : (
                <span className="text-muted">
                  // short link will appear here
                </span>
              )}
            </div>
          </div>

          {/* Line 4: Status / Rate limit / Error feedback */}
          <div className="terminal-line">
            <span className="terminal-gutter">4</span>
            <div className="terminal-content">{renderStatusLine()}</div>
          </div>
        </div>

        <div className="terminal-footer">
          <span className="terminal-hint">
            Press <kbd>Enter</kbd> to execute
          </span>
          <button
            type="submit"
            className="btn-primary"
            disabled={isLoading || !longUrl.trim()}
          >
            <span>{isLoading ? 'Shortening...' : 'Shorten'}</span>
            <CornerDownLeft size={14} />
          </button>
        </div>
      </form>
    </section>
  );
}

