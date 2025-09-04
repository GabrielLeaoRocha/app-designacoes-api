const BASE_URL = 'http://localhost:3030';

async function request(path, { method = 'GET', body, headers } = {}) {
  const opts = { method, headers: { 'Content-Type': 'application/json', ...(headers || {}) } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${path}`, opts);
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`HTTP ${res.status}: ${txt}`);
  }
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text();
}

export function get(path, headers) {
  return request(path, { method: 'GET', headers });
}

export function post(path, body, headers) {
  return request(path, { method: 'POST', body, headers });
}

export function put(path, body, headers) {
  return request(path, { method: 'PUT', body, headers });
}

export function del(path, headers) {
  return request(path, { method: 'DELETE', headers });
}
