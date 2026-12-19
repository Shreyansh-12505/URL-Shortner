const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

async function request(method, path, body) {
  const start = performance.now();
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return {
      ok: res.ok,
      status: res.status,
      data,
      latencyMs,
      method,
      path,
    };
  } catch (err) {
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    return {
      ok: false,
      status: 0,
      data: { message: err?.message || 'Network error' },
      latencyMs,
      method,
      path,
    };
  }
}

export function createShortUrl(longUrl) {
  return request('POST', '/createShortUrl', { longUrl });
}

export function getUrlStats(shortCode) {
  return request('GET', `/${encodeURIComponent(shortCode)}/stats`);
}

export function deleteShortUrl(shortCode) {
  return request('DELETE', `/${encodeURIComponent(shortCode)}`);
}

export { BASE_URL };

