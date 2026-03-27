import React, { createContext, useContext, useState } from 'react';

const ActorViewContext = createContext(null);

export function ActorViewProvider({ children }) {
  const [actorViewState, setActorViewState] = useState(null);

  function openActorView(actor, originMovie) {
    setActorViewState({ actor, originMovie });
  }

  function closeActorView() {
    setActorViewState(null);
  }

  return (
    <ActorViewContext.Provider value={{ actorViewState, openActorView, closeActorView }}>
      {children}
    </ActorViewContext.Provider>
  );
}

export function useActorView() {
  return useContext(ActorViewContext);
}
