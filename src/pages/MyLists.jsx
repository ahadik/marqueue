import React, { useCallback, useState } from 'react';
import styled from 'styled-components';
import { AnimatePresence } from 'framer-motion';
import { theme } from '../theme';
import { useMovieLists } from '../contexts/MovieListContext';
import EmptyState from '../components/EmptyState';
import MovieDetailModal from '../components/MovieDetailModal';
import PosterCard from '../components/PosterCard';

const Page = styled.div`
  padding: calc(${theme.headerHeight} + 16px) 8px 48px;
  max-width: 1200px;
  @media (min-width: 600px) {
    padding-top: calc(${theme.headerHeight} + 32px);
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
  align-items: center;
  position: sticky;
  top: calc(var(--header-nav-height, 44px) + env(safe-area-inset-top) - 1px);
  @media (min-width: 600px) {
    top: calc(var(--header-nav-height, 44px) + env(safe-area-inset-top) + 16px - 1px);
  }
  background: ${theme.bg};
  z-index: 90;
  margin: 0 -8px;
  padding: 0 16px;
  @media (min-width: 600px) {
    margin: 0 -16px;
    padding: 0 24px;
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

const GridToggleBtn = styled.button`
  margin-left: auto;
  background: ${theme.bgCard};
  border: none;
  cursor: pointer;
  color: ${theme.textDimmed};
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 50%;
  transition: color 0.1s, background 0.1s;
  &:hover {
    color: ${theme.text};
    background: ${theme.bgCardHover};
  }
  @media (min-width: 600px) {
    display: none;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: ${(p) => p.$cols === 3 ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)'};
  gap: 8px;
  @media (min-width: 600px) {
    grid-template-columns: repeat(4, 1fr);
  }
  @media (min-width: 900px) {
    grid-template-columns: repeat(6, 1fr);
  }
`;

function ListCard({ movie, onShowDetail }) {
  return <PosterCard movie={movie} onClick={() => onShowDetail(movie)} />;
}

export default function MyLists() {
  const [tab, setTab] = useState('watchlist');
  const { seen, watchlist } = useMovieLists();
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [cols, setCols] = useState(() => {
    const saved = sessionStorage.getItem('myListsCols');
    return saved === '3' ? 3 : 2;
  });

  const movies = tab === 'seen' ? seen : watchlist;

  const handleShowDetail = useCallback((movie) => setSelectedMovie(movie), []);
  const handleCloseDetail = useCallback(() => setSelectedMovie(null), []);

  return (
    <Page>
      <AnimatePresence>
        {selectedMovie && (
          <MovieDetailModal movie={selectedMovie} onClose={handleCloseDetail} />
        )}
      </AnimatePresence>

      <TabRow>
        <Tab $active={tab === 'watchlist'} onClick={() => setTab('watchlist')}>
          Queue
          <Count>{watchlist.length}</Count>
        </Tab>
        <Tab $active={tab === 'seen'} onClick={() => setTab('seen')}>
          Seen
          <Count>{seen.length}</Count>
        </Tab>
        <GridToggleBtn onClick={() => setCols((c) => { const next = c === 2 ? 3 : 2; sessionStorage.setItem('myListsCols', next); return next; })} title="Toggle grid size">
          <i className={cols === 2 ? 'fa-solid fa-table-cells' : 'fa-solid fa-table-cells-large'} />
        </GridToggleBtn>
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
        <Grid $cols={cols}>
          {movies.map((movie) => (
            <ListCard
              key={movie.movieId}
              movie={movie}
              onShowDetail={handleShowDetail}
            />
          ))}
        </Grid>
      )}
    </Page>
  );
}
