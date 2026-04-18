import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import admin from 'firebase-admin';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
});
const adminDb = admin.firestore();

const PAGE_BUILDER_URL =
  process.env.PAGE_BUILDER_URL || 'https://page-builder-server.fcc.lol';
const TMDB_API_KEY = process.env.VITE_TMDB_API_KEY;

const app = express();
const port = 3101;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));

app.get('/api', (req, res) => {
  res.json({ message: 'Marqueue API' });
});

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer (.+)$/);
  if (!match) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }
  try {
    const decoded = await admin.auth().verifyIdToken(match[1]);
    req.uid = decoded.uid;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

const LIST_NAMES = new Set(['watchlist', 'seen']);

// ─── User lists API (for external integrations) ──────────────────────────────

app.get('/api/me/lists', requireAuth, async (req, res) => {
  try {
    const userMovies = adminDb.collection('userMovies').doc(req.uid);
    const [watchSnap, seenSnap] = await Promise.all([
      userMovies.collection('watchlist').get(),
      userMovies.collection('seen').get(),
    ]);
    res.json({
      watchlist: watchSnap.docs.map((d) => d.data()),
      seen: seenSnap.docs.map((d) => d.data()),
    });
  } catch (err) {
    console.error('GET /api/me/lists failed', err);
    res.status(500).json({ error: 'Failed to fetch lists' });
  }
});

app.post('/api/me/lists/:list', requireAuth, async (req, res) => {
  const { list } = req.params;
  if (!LIST_NAMES.has(list)) {
    return res.status(400).json({ error: 'Invalid list name' });
  }
  const movie = req.body;
  if (!movie || !movie.movieId) {
    return res.status(400).json({ error: 'Missing movieId' });
  }
  const movieId = String(movie.movieId);
  try {
    const userMovies = adminDb.collection('userMovies').doc(req.uid);
    await userMovies.collection(list).doc(movieId).set({
      ...movie,
      movieId,
      addedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    if (list === 'seen') {
      await userMovies.collection('watchlist').doc(movieId).delete();
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('POST /api/me/lists failed', err);
    res.status(500).json({ error: 'Failed to add item' });
  }
});

app.delete('/api/me/lists/:list/:movieId', requireAuth, async (req, res) => {
  const { list, movieId } = req.params;
  if (!LIST_NAMES.has(list)) {
    return res.status(400).json({ error: 'Invalid list name' });
  }
  try {
    await adminDb
      .collection('userMovies')
      .doc(req.uid)
      .collection(list)
      .doc(String(movieId))
      .delete();
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/me/lists failed', err);
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

// ─── Lists App connection ────────────────────────────────────────────────────

function connectionDoc(uid) {
  return adminDb.collection('userConnections').doc(uid).collection('apps').doc('listsApp');
}

async function pageBuilderRequest(apiKey, method, path, body) {
  const res = await fetch(`${PAGE_BUILDER_URL}${path}`, {
    method,
    headers: {
      'X-Api-Key': apiKey,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = new Error(`page-builder ${method} ${path} → ${res.status}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}

async function getConnection(uid) {
  const snap = await connectionDoc(uid).get();
  return snap.exists ? snap.data() : null;
}

app.get('/api/me/connections/lists', requireAuth, async (req, res) => {
  try {
    const conn = await getConnection(req.uid);
    if (!conn) return res.json({ connected: false });
    res.json({
      connected: true,
      watchlistPageId: conn.watchlistPageId,
      seenPageId: conn.seenPageId,
    });
  } catch (err) {
    console.error('GET connections/lists failed', err);
    res.status(500).json({ error: 'Failed to read connection' });
  }
});

app.post('/api/me/connections/lists', requireAuth, async (req, res) => {
  const { apiKey } = req.body || {};
  if (!apiKey || typeof apiKey !== 'string') {
    return res.status(400).json({ error: 'Missing apiKey' });
  }
  try {
    // Verify key by listing pages.
    await pageBuilderRequest(apiKey, 'GET', '/pages?limit=1');

    // Auto-create two movies-type pages.
    const [watchlist, seen] = await Promise.all([
      pageBuilderRequest(apiKey, 'POST', '/pages', {
        title: 'Marqueue Watchlist',
        pageType: 'movies',
      }),
      pageBuilderRequest(apiKey, 'POST', '/pages', {
        title: 'Marqueue Seen',
        pageType: 'movies',
      }),
    ]);

    const watchlistPageId = watchlist?.page?.id || watchlist?.id;
    const seenPageId = seen?.page?.id || seen?.id;
    if (!watchlistPageId || !seenPageId) {
      throw new Error('Could not resolve created page IDs');
    }

    await connectionDoc(req.uid).set({
      apiKey,
      watchlistPageId,
      seenPageId,
      connectedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    res.json({ connected: true, watchlistPageId, seenPageId });
  } catch (err) {
    console.error('POST connections/lists failed', err);
    const status = err.status === 401 || err.status === 403 ? 400 : 500;
    res.status(status).json({
      error: status === 400 ? 'Invalid lists-app API key' : 'Failed to connect',
    });
  }
});

app.delete('/api/me/connections/lists', requireAuth, async (req, res) => {
  try {
    await connectionDoc(req.uid).delete();
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE connections/lists failed', err);
    res.status(500).json({ error: 'Failed to disconnect' });
  }
});

// ─── Mirror Marqueue writes to lists-app ─────────────────────────────────────

app.post('/api/me/connections/lists/mirror', requireAuth, async (req, res) => {
  const { list, action, movieId } = req.body || {};
  if (!LIST_NAMES.has(list) || !['add', 'remove'].includes(action) || !movieId) {
    return res.status(400).json({ error: 'Invalid mirror request' });
  }
  const conn = await getConnection(req.uid);
  if (!conn) return res.json({ skipped: true });

  const pageId = list === 'watchlist' ? conn.watchlistPageId : conn.seenPageId;
  const id = String(movieId);

  try {
    if (action === 'add') {
      await pageBuilderRequest(conn.apiKey, 'PATCH', `/pages/${pageId}/items/${id}`, {
        tmdbid: Number(id),
        linkType: 'MOVIE',
      });
      // Match client behavior: adding to seen removes from watchlist.
      if (list === 'seen') {
        await pageBuilderRequest(
          conn.apiKey,
          'DELETE',
          `/pages/${conn.watchlistPageId}/items/${id}`,
        ).catch(() => {});
      }
    } else {
      await pageBuilderRequest(
        conn.apiKey,
        'DELETE',
        `/pages/${pageId}/items/${id}`,
      ).catch(() => {});
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('mirror failed', err.status, err.body || err.message);
    res.status(502).json({ error: 'Mirror failed', detail: err.body || err.message });
  }
});

// ─── Pull from lists-app and reconcile into Firestore ────────────────────────

async function tmdbFetchMovie(tmdbId) {
  if (!TMDB_API_KEY) throw new Error('TMDB_API_KEY not configured');
  const url = `https://api.themoviedb.org/3/movie/${tmdbId}?language=en-US&api_key=${TMDB_API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB ${tmdbId} → ${res.status}`);
  const m = await res.json();
  return {
    movieId: String(m.id),
    title: m.title,
    posterPath: m.poster_path || null,
    overview: m.overview || '',
    releaseDate: m.release_date || '',
    voteAverage: m.vote_average || 0,
    genres: (m.genres || []).map((g) => g.name),
  };
}

app.post('/api/me/connections/lists/sync', requireAuth, async (req, res) => {
  const conn = await getConnection(req.uid);
  if (!conn) return res.status(400).json({ error: 'Not connected' });

  try {
    const [watchItems, seenItems, watchSnap, seenSnap] = await Promise.all([
      pageBuilderRequest(conn.apiKey, 'GET', `/pages/${conn.watchlistPageId}/items`),
      pageBuilderRequest(conn.apiKey, 'GET', `/pages/${conn.seenPageId}/items`),
      adminDb.collection('userMovies').doc(req.uid).collection('watchlist').get(),
      adminDb.collection('userMovies').doc(req.uid).collection('seen').get(),
    ]);

    const listsWatchIds = new Set(
      (watchItems || [])
        .map((i) => i.tmdbid || i?.basicInfo?.parsed?.tmdbId)
        .filter(Boolean)
        .map(String),
    );
    const listsSeenIds = new Set(
      (seenItems || [])
        .map((i) => i.tmdbid || i?.basicInfo?.parsed?.tmdbId)
        .filter(Boolean)
        .map(String),
    );
    const marqueeWatchIds = new Set(watchSnap.docs.map((d) => d.id));
    const marqueeSeenIds = new Set(seenSnap.docs.map((d) => d.id));

    const toAddToMarqueeWatch = [...listsWatchIds].filter(
      (id) => !marqueeWatchIds.has(id) && !marqueeSeenIds.has(id),
    );
    const toAddToMarqueeSeen = [...listsSeenIds].filter((id) => !marqueeSeenIds.has(id));
    const toPushToListsWatch = [...marqueeWatchIds].filter((id) => !listsWatchIds.has(id));
    const toPushToListsSeen = [...marqueeSeenIds].filter((id) => !listsSeenIds.has(id));

    const userMovies = adminDb.collection('userMovies').doc(req.uid);

    // Pull: fetch TMDB details + write to Firestore.
    await Promise.all([
      ...toAddToMarqueeWatch.map(async (id) => {
        try {
          const movie = await tmdbFetchMovie(id);
          await userMovies.collection('watchlist').doc(id).set({
            ...movie,
            addedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
        } catch (e) {
          console.error('pull watchlist', id, e.message);
        }
      }),
      ...toAddToMarqueeSeen.map(async (id) => {
        try {
          const movie = await tmdbFetchMovie(id);
          await userMovies.collection('seen').doc(id).set({
            ...movie,
            addedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          await userMovies.collection('watchlist').doc(id).delete();
        } catch (e) {
          console.error('pull seen', id, e.message);
        }
      }),
    ]);

    // Push: send missing items to lists-app.
    await Promise.all([
      ...toPushToListsWatch.map((id) =>
        pageBuilderRequest(conn.apiKey, 'PATCH', `/pages/${conn.watchlistPageId}/items/${id}`, {
          tmdbid: Number(id),
          linkType: 'MOVIE',
        }).catch((e) => console.error('push watchlist', id, e.status)),
      ),
      ...toPushToListsSeen.map((id) =>
        pageBuilderRequest(conn.apiKey, 'PATCH', `/pages/${conn.seenPageId}/items/${id}`, {
          tmdbid: Number(id),
          linkType: 'MOVIE',
        }).catch((e) => console.error('push seen', id, e.status)),
      ),
    ]);

    res.json({
      pulled: {
        watchlist: toAddToMarqueeWatch.length,
        seen: toAddToMarqueeSeen.length,
      },
      pushed: {
        watchlist: toPushToListsWatch.length,
        seen: toPushToListsSeen.length,
      },
    });
  } catch (err) {
    console.error('sync failed', err);
    res.status(500).json({ error: 'Sync failed' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
