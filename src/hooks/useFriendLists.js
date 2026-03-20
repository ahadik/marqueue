import { useState, useEffect } from 'react';
import { collection, getDocs, getDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

export function useFriendLists(friendId) {
  const [friendProfile, setFriendProfile] = useState(null);
  const [friendSeen, setFriendSeen] = useState([]);
  const [friendWatchlist, setFriendWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!friendId) return;

    async function fetchData() {
      setLoading(true);
      const [profileSnap, seenSnap, watchSnap] = await Promise.all([
        getDoc(doc(db, 'users', friendId)),
        getDocs(collection(db, 'userMovies', friendId, 'seen')),
        getDocs(collection(db, 'userMovies', friendId, 'watchlist')),
      ]);

      setFriendProfile(profileSnap.exists() ? profileSnap.data() : null);
      setFriendSeen(seenSnap.docs.map((d) => d.data()));
      setFriendWatchlist(watchSnap.docs.map((d) => d.data()));
      setLoading(false);
    }

    fetchData();
  }, [friendId]);

  return { friendProfile, friendSeen, friendWatchlist, loading };
}
