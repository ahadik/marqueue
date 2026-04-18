import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';
import { mirrorListChange } from '../api/marqueue';

const MovieListContext = createContext();

export function useMovieLists() {
  return useContext(MovieListContext);
}

export function MovieListProvider({ children }) {
  const { user } = useAuth();
  const [seen, setSeen] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setSeen([]);
      setWatchlist([]);
      setLoading(false);
      return;
    }

    const uid = user.uid;
    const unsubSeen = onSnapshot(
      collection(db, 'userMovies', uid, 'seen'),
      (snap) => setSeen(snap.docs.map((d) => d.data()))
    );
    const unsubWatch = onSnapshot(
      collection(db, 'userMovies', uid, 'watchlist'),
      (snap) => {
        setWatchlist(snap.docs.map((d) => d.data()));
        setLoading(false);
      }
    );

    return () => {
      unsubSeen();
      unsubWatch();
    };
  }, [user]);

  const addToSeen = async (movie) => {
    const uid = user.uid;
    await setDoc(doc(db, 'userMovies', uid, 'seen', movie.movieId), {
      ...movie,
      addedAt: serverTimestamp(),
    });
    // Remove from watchlist if present
    await deleteDoc(doc(db, 'userMovies', uid, 'watchlist', movie.movieId));
    mirrorListChange({ list: 'seen', action: 'add', movieId: movie.movieId });
  };

  const addToWatchlist = async (movie) => {
    await setDoc(
      doc(db, 'userMovies', user.uid, 'watchlist', movie.movieId),
      { ...movie, addedAt: serverTimestamp() }
    );
    mirrorListChange({ list: 'watchlist', action: 'add', movieId: movie.movieId });
  };

  const removeFromSeen = async (movieId) => {
    await deleteDoc(doc(db, 'userMovies', user.uid, 'seen', movieId));
    mirrorListChange({ list: 'seen', action: 'remove', movieId });
  };

  const removeFromWatchlist = async (movieId) => {
    await deleteDoc(doc(db, 'userMovies', user.uid, 'watchlist', movieId));
    mirrorListChange({ list: 'watchlist', action: 'remove', movieId });
  };

  const isInSeen = (movieId) => seen.some((m) => m.movieId === String(movieId));
  const isInWatchlist = (movieId) =>
    watchlist.some((m) => m.movieId === String(movieId));

  return (
    <MovieListContext.Provider
      value={{
        seen,
        watchlist,
        loading,
        addToSeen,
        addToWatchlist,
        removeFromSeen,
        removeFromWatchlist,
        isInSeen,
        isInWatchlist,
      }}
    >
      {children}
    </MovieListContext.Provider>
  );
}
