import { auth } from '../firebase';

async function authedFetch(path, opts = {}) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  const token = await user.getIdToken();
  return fetch(path, {
    ...opts,
    headers: {
      ...(opts.headers || {}),
      Authorization: `Bearer ${token}`,
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
}

// Fire-and-forget. Never throws; logs on failure.
export function mirrorListChange({ list, action, movieId }) {
  if (!auth.currentUser) return;
  authedFetch('/api/me/connections/lists/mirror', {
    method: 'POST',
    body: JSON.stringify({ list, action, movieId: String(movieId) }),
  }).catch((err) => console.warn('mirror failed', err));
}

export async function getListsConnection() {
  const res = await authedFetch('/api/me/connections/lists');
  if (!res.ok) throw new Error('Failed to read connection');
  return res.json();
}

export async function connectListsApp(apiKey) {
  const res = await authedFetch('/api/me/connections/lists', {
    method: 'POST',
    body: JSON.stringify({ apiKey }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to connect');
  return data;
}

export async function disconnectListsApp() {
  const res = await authedFetch('/api/me/connections/lists', { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to disconnect');
  return res.json();
}

export async function syncListsApp() {
  const res = await authedFetch('/api/me/connections/lists/sync', { method: 'POST' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Sync failed');
  return data;
}
