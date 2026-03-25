import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useFriends } from './useFriends';

/**
 * Fetches all friends' watchlists AND seen lists,
 * then builds a map: movieId → { wantToWatch: [friend], haveSeen: [friend] }
 */
export function useFriendsMovieSignals(userId) {
  const { friends, loading: friendsLoading } = useFriends(userId);
  const [signalMap, setSignalMap] = useState(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || friendsLoading) return;

    if (friends.length === 0) {
      setSignalMap(new Map());
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchAll() {
      setLoading(true);
      try {
        const results = await Promise.all(
          friends.map(async (friend) => {
            const friendInfo = {
              uid: friend.uid,
              photoURL: friend.photoURL,
              displayName: friend.displayName,
            };

            const [watchlistSnap, seenSnap] = await Promise.all([
              getDocs(collection(db, 'userMovies', friend.uid, 'watchlist')),
              getDocs(collection(db, 'userMovies', friend.uid, 'seen')),
            ]);

            return {
              friend: friendInfo,
              watchlist: watchlistSnap.docs.map((d) => d.data().movieId),
              seen: seenSnap.docs.map((d) => d.data().movieId),
            };
          })
        );

        if (cancelled) return;

        const map = new Map();

        for (const { friend, watchlist, seen } of results) {
          for (const movieId of watchlist) {
            if (!map.has(movieId)) map.set(movieId, { wantToWatch: [], haveSeen: [] });
            map.get(movieId).wantToWatch.push(friend);
          }
          for (const movieId of seen) {
            if (!map.has(movieId)) map.set(movieId, { wantToWatch: [], haveSeen: [] });
            map.get(movieId).haveSeen.push(friend);
          }
        }

        setSignalMap(map);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchAll();
    return () => { cancelled = true; };
  }, [userId, friends, friendsLoading]);

  return { signalMap, loading: loading || friendsLoading };
}
