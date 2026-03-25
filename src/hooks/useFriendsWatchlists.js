import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useFriends } from './useFriends';

export function useFriendsWatchlists(userId) {
  const { friends, loading: friendsLoading } = useFriends(userId);
  const [moviesWithFriends, setMoviesWithFriends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || friendsLoading) return;

    if (friends.length === 0) {
      setMoviesWithFriends([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchWatchlists() {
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
              movies: [
                ...watchlistSnap.docs.map((d) => d.data()),
                ...seenSnap.docs.map((d) => d.data()),
              ],
            };
          })
        );

        if (cancelled) return;

        const movieMap = new Map();
        for (const { friend, movies } of results) {
          for (const movie of movies) {
            const id = movie.movieId;
            if (!movieMap.has(id)) {
              movieMap.set(id, { movie, friends: [] });
            }
            const entry = movieMap.get(id);
            if (!entry.friends.some((f) => f.uid === friend.uid)) {
              entry.friends.push(friend);
            }
          }
        }

        setMoviesWithFriends(Array.from(movieMap.values()));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchWatchlists();
    return () => { cancelled = true; };
  }, [userId, friends, friendsLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  return { moviesWithFriends, loading: loading || friendsLoading };
}
