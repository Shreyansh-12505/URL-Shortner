import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import KpiRow from './components/KpiRow';
import TerminalCard from './components/TerminalCard';
import ServicesCard from './components/ServicesCard';
import LiveLogsCard from './components/LiveLogsCard';
import {
  BASE_URL,
  createShortUrl,
  deleteShortUrl,
  getUrlStats,
} from './api/urlApi';

const STORAGE_KEYS = {
  logs: 'shortcli_logs_v1',
  totalLinks: 'shortcli_total_links_v1',
  lastLatency: 'shortcli_last_latency_v1',
  clicksByCode: 'shortcli_clicks_by_code_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function formatNow() {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

function extractShortCode(data) {
  if (data?.shortCode) return data.shortCode;
  if (data?.shortcode) return data.shortcode;
  if (data?.shortUrl) {
    const parts = data.shortUrl.split('/').filter(Boolean);
    return parts[parts.length - 1] || '';
  }
  return '';
}

export default function App() {
  const [longUrl, setLongUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastCreated, setLastCreated] = useState(null);
  const [terminalStatus, setTerminalStatus] = useState(null);
  const [activeStats, setActiveStats] = useState(null);
  const [apiHealthy, setApiHealthy] = useState(true);

  const [logs, setLogs] = useState(() => readStorage(STORAGE_KEYS.logs, []));
  const [totalLinks, setTotalLinks] = useState(() =>
    readStorage(STORAGE_KEYS.totalLinks, 0)
  );
  const [lastLatency, setLastLatency] = useState(() =>
    readStorage(STORAGE_KEYS.lastLatency, null)
  );
  const [clicksByCode, setClicksByCode] = useState(() =>
    readStorage(STORAGE_KEYS.clicksByCode, {})
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs.slice(-100)));
    } catch {
      // Ignore storage quota errors
    }
  }, [logs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.totalLinks, JSON.stringify(totalLinks));
    } catch {
      // Ignore
    }
  }, [totalLinks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lastLatency, JSON.stringify(lastLatency));
    } catch {
      // Ignore
    }
  }, [lastLatency]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.clicksByCode,
        JSON.stringify(clicksByCode)
      );
    } catch {
      // Ignore
    }
  }, [clicksByCode]);

  const totalClicks = useMemo(
    () =>
      Object.values(clicksByCode).reduce(
        (sum, count) => sum + (Number(count) || 0),
        0
      ),
    [clicksByCode]
  );

  const recordResult = (res) => {
    setLastLatency(res.latencyMs);
    setApiHealthy(res.status !== 0);
    setLogs((prev) => [
      ...prev.slice(-99),
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        time: formatNow(),
        method: res.method,
        path: res.path,
        status: res.status,
        latencyMs: res.latencyMs,
      },
    ]);
  };

  const handleShorten = async () => {
    const trimmed = longUrl.trim();
    if (!trimmed) return;

    setIsLoading(true);
    const res = await createShortUrl(trimmed);
    recordResult(res);
    setIsLoading(false);

    if (res.status === 201 && res.data?.shortUrl) {
      const code = extractShortCode(res.data);
      setLastCreated({
        shortUrl: res.data.shortUrl,
        longUrl: res.data.longUrl || trimmed,
        shortCode: code,
      });
      setTotalLinks((c) => c + 1);
      setTerminalStatus({
        type: 'success',
        message: `201 Created (${res.latencyMs}ms)`,
      });
      setLongUrl('');
      return;
    }

    if (res.status === 429) {
      setTerminalStatus({
        type: 'warning',
        message: 'Rate limit exceeded. Wait for tokens to refill.',
      });
      return;
    }

    if (res.status === 400) {
      setTerminalStatus({
        type: 'error',
        message: res.data?.message || 'Invalid URL (400 Bad Request).',
      });
      return;
    }

    setTerminalStatus({
      type: 'error',
      message:
        res.status === 0
          ? `Cannot reach API at ${BASE_URL}`
          : res.data?.message || `Request failed (${res.status})`,
    });
  };

  const handleFetchStats = async (shortCode) => {
    setIsLoading(true);
    const res = await getUrlStats(shortCode);
    recordResult(res);
    setIsLoading(false);

    if (res.status === 200 && res.data?.stats) {
      const stats = res.data.stats;
      setActiveStats(stats);
      setClicksByCode((prev) => ({
        ...prev,
        [stats.shortCode || shortCode]: Number(stats.clicks) || 0,
      }));
    } else if (res.status === 404) {
      setActiveStats(null);
      setTerminalStatus({
        type: 'error',
        message: `404 Link /${shortCode} not found.`,
      });
    }
  };

  const handleDeleteCode = async (shortCode) => {
    if (!shortCode) return;
    setIsLoading(true);
    const res = await deleteShortUrl(shortCode);
    recordResult(res);
    setIsLoading(false);

    if (res.status === 200) {
      if (lastCreated?.shortCode === shortCode) {
        setLastCreated(null);
      }
      if (activeStats?.shortCode === shortCode) {
        setActiveStats(null);
      }
      setTerminalStatus({
        type: 'success',
        message: `Deleted /${shortCode} (${res.latencyMs}ms)`,
      });
    } else if (res.status === 404) {
      setTerminalStatus({
        type: 'error',
        message: `404 Link /${shortCode} not found.`,
      });
    }
  };

  const handleRefreshServices = async () => {
    setIsRefreshing(true);
    const start = performance.now();
    try {
      await fetch(`${BASE_URL}/healthcheck-ping`, { method: 'GET' });
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      setApiHealthy(true);
      setLastLatency(latencyMs);
    } catch {
      setApiHealthy(false);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleClearSession = () => {
    setLogs([]);
    setTotalLinks(0);
    setLastLatency(null);
    setClicksByCode({});
    setLastCreated(null);
    setActiveStats(null);
    setTerminalStatus(null);
    Object.values(STORAGE_KEYS).forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore
      }
    });
  };

  return (
    <main className="app-shell">
      <Header onClearSession={handleClearSession} />

      <KpiRow
        totalLinks={totalLinks}
        lastLatency={lastLatency}
        totalClicks={totalClicks}
      />

      <TerminalCard
        longUrl={longUrl}
        onChangeUrl={setLongUrl}
        onShorten={handleShorten}
        onDeleteShortCode={handleDeleteCode}
        isLoading={isLoading}
        lastCreated={lastCreated}
        terminalStatus={terminalStatus}
      />

      <ServicesCard
        apiHealthy={apiHealthy}
        onRefresh={handleRefreshServices}
        isRefreshing={isRefreshing}
      />

      <LiveLogsCard
        logs={logs}
        onFetchStats={handleFetchStats}
        onDeleteCode={handleDeleteCode}
        activeStats={activeStats}
        isBusy={isLoading}
      />
    </main>
  );
}

