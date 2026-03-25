import React, { useCallback, useState } from 'react';
import styled from 'styled-components';
import { AnimatePresence } from 'framer-motion';
import { theme } from '../theme';
import { useMovieLists } from '../contexts/MovieListContext';
import EmptyState from '../components/EmptyState';
import MovieDetailModal from '../components/MovieDetailModal';
import PosterCard from '../components/PosterCard';
import Toast from '../components/Toast';

const Page = styled.div`
  padding: calc(${theme.headerHeight} + 20px) 8px 48px;
  max-width: 1200px;
  @media (min-width: 600px) {
    padding-top: calc(${theme.headerHeight} + 36px);
    padding-left: 16px;
    padding-right: 16px;
  }
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const TabRow = styled.div`
  display: flex;
  gap: 16px;
  position: sticky;
  top: calc(var(--header-nav-height, 44px) + env(safe-area-inset-top));
  @media (min-width: 600px) {
    top: calc(var(--header-nav-height, 44px) + env(safe-area-inset-top) + 16px);
  }
  background: ${theme.bg};
  z-index: 90;
  margin: 0 -8px;
  padding: 0 16px;
  @media (min-width: 600px) {
    margin: 0 -16px;
    padding: 0 32px;
  }
`;

const Tab = styled.button`
  padding: 16px 0;
  border: none;
  border-bottom: 1px solid ${(p) => (p.$active ? theme.accent : 'transparent')};
  background: none;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  font-family: ${theme.font};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${(p) => (p.$active ? theme.text : theme.textDimmed)};
  transition: color 0.1s;
  &:hover {
    color: ${theme.text};
  }
`;

const Count = styled.span`
  font-size: 12px;
  color: ${theme.textDimmed};
  margin-left: 6px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 8px;
`;

function ListCard({ movie, onRemove, onMarkSeen, onAddToQueue, isQueue, isSeen, onShowDetail }) {
  const actions = [
    isQueue
      ? {
          icon: 'fa-solid fa-check',
          color: isSeen ? theme.seen : theme.text,
          bg: isSeen ? 'rgba(58,158,104,0.75)' : 'rgba(20,18,18,0.82)',
          onClick: () => onMarkSeen(movie),
          title: 'Mark as seen',
        }
      : {
          icon: 'fa-solid fa-plus',
          color: theme.accent,
          bg: 'rgba(20,18,18,0.82)',
          onClick: () => onAddToQueue(movie),
          title: 'Add to queue',
        },
    {
      icon: 'fa-solid fa-xmark',
      color: theme.danger,
      bg: 'rgba(20,18,18,0.82)',
      onClick: () => onRemove(movie.movieId),
      title: 'Remove',
    },
  ];

  return <PosterCard movie={movie} onClick={() => onShowDetail(movie)} actions={actions} />;
}

export default function MyLists() {
  const [tab, setTab] = useState('watchlist');
  const { seen, watchlist, removeFromSeen, removeFromWatchlist, addToSeen, addToWatchlist, isInSeen } = useMovieLists();
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [toast, setToast] = useState(null);

  const movies = tab === 'seen' ? seen : watchlist;
  const onRemove = tab === 'seen' ? removeFromSeen : removeFromWatchlist;
  const isQueue = tab === 'watchlist';

  function showToast(message, icon, iconColor) {
    setToast({ message, icon, iconColor });
  }

  async function handleMarkSeen(movie) {
    await addToSeen(movie);
    await removeFromWatchlist(movie.movieId);
    showToast('Marked as seen', 'fa-solid fa-check', theme.seen);
  }

  async function handleAddToQueue(movie) {
    await addToWatchlist(movie);
    await removeFromSeen(movie.movieId);
    showToast('Added to queue', 'fa-solid fa-plus', theme.accent);
  }

  async function handleRemove(movieId) {
    await onRemove(movieId);
    showToast('Removed', 'fa-solid fa-xmark', theme.danger);
  }

  const handleShowDetail = useCallback((movie) => setSelectedMovie(movie), []);
  const handleCloseDetail = useCallback(() => setSelectedMovie(null), []);

  return (
    <Page>
      <AnimatePresence>
        {selectedMovie && (
          <MovieDetailModal movie={selectedMovie} onClose={handleCloseDetail} />
        )}
      </AnimatePresence>

      <Toast
        message={toast?.message}
        icon={toast?.icon}
        iconColor={toast?.iconColor}
        onDone={() => setToast(null)}
      />

      <TabRow>
        <Tab $active={tab === 'watchlist'} onClick={() => setTab('watchlist')}>
          Queue
          <Count>{watchlist.length}</Count>
        </Tab>
        <Tab $active={tab === 'seen'} onClick={() => setTab('seen')}>
          Seen
          <Count>{seen.length}</Count>
        </Tab>
      </TabRow>

      {movies.length === 0 ? (
        <EmptyState
          icon="—"
          message={
            tab === 'seen'
              ? 'No films marked as seen yet.'
              : 'Your queue is empty.'
          }
        />
      ) : (
        <Grid>
          {movies.map((movie) => (
            <ListCard
              key={movie.movieId}
              movie={movie}
              onRemove={handleRemove}
              onMarkSeen={handleMarkSeen}
              onAddToQueue={handleAddToQueue}
              isQueue={isQueue}
              isSeen={isInSeen(movie.movieId)}
              onShowDetail={handleShowDetail}
            />
          ))}
        </Grid>
      )}
    </Page>
  );
}
