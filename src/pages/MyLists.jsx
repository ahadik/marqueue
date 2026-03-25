import React, { useCallback, useState } from 'react';
import styled from 'styled-components';
import { AnimatePresence } from 'framer-motion';
import { theme } from '../theme';
import { useMovieLists } from '../contexts/MovieListContext';
import { IMG_BASE } from '../api/tmdb';
import EmptyState from '../components/EmptyState';
import MovieDetailModal from '../components/MovieDetailModal';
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

const Card = styled.div`
  background: ${theme.bgCard};
  overflow: hidden;
  border-radius: ${theme.radius};
  position: relative;
  cursor: pointer;
  transition: background 0.1s;
  &:hover {
    background: ${theme.bgCardHover};
  }
`;

const Poster = styled.img`
  width: 100%;
  aspect-ratio: 2/3;
  object-fit: cover;
  display: block;
  border-radius: ${theme.radius};
`;

const NoPoster = styled.div`
  width: 100%;
  aspect-ratio: 2/3;
  background: ${theme.bgInput};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${theme.textMuted};
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  padding: 12px;
  text-align: center;
  box-sizing: border-box;
  border-radius: ${theme.radius};
`;

const FabRow = styled.div`
  position: absolute;
  bottom: 8px;
  right: 8px;
  display: flex;
  gap: 6px;
`;

const FabBtn = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: ${(p) => p.$bg || 'rgba(20,18,18,0.82)'};
  color: ${(p) => p.$color || theme.text};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  font-size: 14px;
  flex-shrink: 0;
  transition: opacity 0.1s, transform 0.1s;
  &:hover {
    opacity: 0.8;
    transform: scale(1.07);
  }
  &:active {
    transform: scale(0.93);
  }
`;

function ListCard({ movie, onRemove, onMarkSeen, onAddToQueue, isQueue, isSeen, onShowDetail }) {
  return (
    <Card onClick={() => onShowDetail(movie)}>
      {movie.posterPath ? (
        <Poster src={`${IMG_BASE}${movie.posterPath}`} alt={movie.title} loading="lazy" />
      ) : (
        <NoPoster>{movie.title}</NoPoster>
      )}
      <FabRow>
        {isQueue && (
          <FabBtn
            $color={isSeen ? theme.seen : theme.text}
            $bg={isSeen ? 'rgba(58,158,104,0.75)' : 'rgba(20,18,18,0.82)'}
            onClick={(e) => { e.stopPropagation(); onMarkSeen(movie); }}
            title="Mark as seen"
          >
            <i className="fa-solid fa-check" />
          </FabBtn>
        )}
        {!isQueue && (
          <FabBtn
            $color={theme.accent}
            $bg="rgba(20,18,18,0.82)"
            onClick={(e) => { e.stopPropagation(); onAddToQueue(movie); }}
            title="Add to queue"
          >
            <i className="fa-solid fa-plus" />
          </FabBtn>
        )}
        <FabBtn
          $color={theme.danger}
          $bg="rgba(20,18,18,0.82)"
          onClick={(e) => { e.stopPropagation(); onRemove(movie.movieId); }}
          title="Remove"
        >
          <i className="fa-solid fa-xmark" />
        </FabBtn>
      </FabRow>
    </Card>
  );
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
