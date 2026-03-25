import React, { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';
import { useFriendsMovieSignals } from '../hooks/useFriendsMovieSignals';

const FriendSignalsContext = createContext({ signalMap: new Map(), loading: true });

export function useFriendSignals() {
  return useContext(FriendSignalsContext);
}

export function FriendSignalsProvider({ children }) {
  const { user } = useAuth();
  const { signalMap, loading } = useFriendsMovieSignals(user?.uid);

  return (
    <FriendSignalsContext.Provider value={{ signalMap, loading }}>
      {children}
    </FriendSignalsContext.Provider>
  );
}
