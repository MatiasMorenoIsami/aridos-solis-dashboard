const BASE = '/api';

function getUserId() {
  try {
    const raw = sessionStorage.getItem('aridos_user');
    return raw ? JSON.parse(raw).id : null;
  } catch { return null; }
}

async function req(method, url, body) {
  const headers = { 'Content-Type': 'application/json' };
  const uid = getUserId();
  if (uid) headers['x-user-id'] = uid;
  const res = await fetch(BASE + url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const api = {
  get:   (u)    => req('GET', u),
  post:  (u, b) => req('POST', u, b),
  put:   (u, b) => req('PUT', u, b),
  patch: (u, b) => req('PATCH', u, b),
  del:   (u)    => req('DELETE', u),
};
