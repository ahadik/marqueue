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

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
