import React, { useCallback, useEffect, useState } from 'react';
import styled from 'styled-components';
import { AnimatePresence } from 'framer-motion';
import { theme } from '../theme';
import { useMovieLists } from '../contexts/MovieListContext';
import EmptyState from '../components/EmptyState';
import MovieDetailModal from '../components/MovieDetailModal';
import PosterCard from '../components/PosterCard';
import { getMovieDetails } from '../api/tmdb';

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

const IconBtn = styled.button`
  background: ${theme.bgCard};
  border: none;
  cursor: pointer;
  color: ${(p) => (p.$active ? theme.accent : theme.textDimmed)};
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
`;

const GridToggleBtn = styled(IconBtn)`
  @media (min-width: 600px) {
    display: none;
  }
`;

const SortPanel = styled.div`
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  margin: -8px 0;
`;

const SortChip = styled.button`
  flex-shrink: 0;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$active ? theme.accent : theme.border)};
  background: ${(p) => (p.$active ? 'rgba(254,178,0,0.1)' : 'transparent')};
  color: ${(p) => (p.$active ? theme.accent : theme.textMuted)};
  font-family: ${theme.font};
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: color 0.1s, border-color 0.1s, background 0.1s;
  &:hover {
    color: ${theme.text};
    border-color: ${theme.textDimmed};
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

const SectionHeader = styled.div`
  font-family: ${theme.font};
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${theme.textFaded};
  padding: 4px 0 2px;
`;

const SORT_OPTIONS = [
  { key: 'addedAt',     label: 'Recently Added', reversible: true  },
  { key: 'releaseDate', label: 'Release Date',   reversible: true  },
  { key: 'title',       label: 'Title A→Z',      reversible: false },
  { key: 'genre',       label: 'Genre',          reversible: false },
  { key: 'voteAverage', label: 'Rating',         reversible: true  },
  { key: 'runtime',     label: 'Run Time',       reversible: true  },
  { key: 'director',    label: 'Director',       reversible: false },
  { key: 'studio',      label: 'Studio',         reversible: false },
];

const NEEDS_DETAILS = ['director', 'runtime', 'studio'];
const GROUPED_SORTS = ['genre', 'director', 'studio'];

function getGroupKey(movie, key, cache) {
  if (key === 'genre')    return movie.genres?.[0] || 'Unknown';
  if (key === 'director') return cache.get(movie.movieId)?.credits?.crew?.find((c) => c.job === 'Director')?.name || 'Unknown';
  if (key === 'studio')   return cache.get(movie.movieId)?.production_companies?.[0]?.name || 'Unknown';
}

function sortMovies(movies, key, dir, cache) {
  const d = dir === 'asc' ? 1 : -1;
  return [...movies].sort((a, b) => {
    switch (key) {
      case 'addedAt':     return ((a.addedAt?.seconds ?? 0) - (b.addedAt?.seconds ?? 0)) * d;
      case 'releaseDate': return (a.releaseDate || '').localeCompare(b.releaseDate || '') * d;
      case 'title':       return (a.title || '').localeCompare(b.title || '') * d;
      case 'genre':       return (a.genres?.[0] || '').localeCompare(b.genres?.[0] || '') * d;
      case 'voteAverage': return ((a.voteAverage ?? 0) - (b.voteAverage ?? 0)) * d;
      case 'runtime': {
        const ra = cache.get(a.movieId)?.runtime ?? 0;
        const rb = cache.get(b.movieId)?.runtime ?? 0;
        return (ra - rb) * d;
      }
      case 'director': {
        const da = cache.get(a.movieId)?.credits?.crew?.find((c) => c.job === 'Director')?.name || '';
        const db = cache.get(b.movieId)?.credits?.crew?.find((c) => c.job === 'Director')?.name || '';
        return da.localeCompare(db);
      }
      case 'studio': {
        const sa = cache.get(a.movieId)?.production_companies?.[0]?.name || '';
        const sb = cache.get(b.movieId)?.production_companies?.[0]?.name || '';
        return sa.localeCompare(sb);
      }
      default: return 0;
    }
  });
}

function groupMovies(sorted, key, cache) {
  const groups = [];
  for (const movie of sorted) {
    const label = getGroupKey(movie, key, cache);
    const last = groups[groups.length - 1];
    if (last && last.label === label) {
      last.movies.push(movie);
    } else {
      groups.push({ label, movies: [movie] });
    }
  }
  return groups;
}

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
  const [sortKey, setSortKey] = useState(() => sessionStorage.getItem('myListsSort') || 'addedAt');
  const [sortDir, setSortDir] = useState(() => sessionStorage.getItem('myListsSortDir') || 'desc');
  const [sortOpen, setSortOpen] = useState(false);
  const [detailsCache, setDetailsCache] = useState(new Map());
  const [detailsLoading, setDetailsLoading] = useState(false);

  const movies = tab === 'seen' ? seen : watchlist;

  useEffect(() => {
    if (!NEEDS_DETAILS.includes(sortKey) || movies.length === 0) return;
    const missing = movies.filter((m) => !detailsCache.has(m.movieId)).map((m) => m.movieId);
    if (missing.length === 0) return;
    setDetailsLoading(true);
    Promise.all(missing.map((id) => getMovieDetails(id).catch(() => null))).then((results) => {
      setDetailsCache((prev) => {
        const next = new Map(prev);
        missing.forEach((id, i) => { if (results[i]) next.set(id, results[i]); });
        return next;
      });
      setDetailsLoading(false);
    });
  }, [sortKey, movies]);

  function handleSort(key, reversible) {
    if (key === sortKey && reversible) {
      const next = sortDir === 'desc' ? 'asc' : 'desc';
      setSortDir(next);
      sessionStorage.setItem('myListsSortDir', next);
    } else {
      setSortKey(key);
      setSortDir('desc');
      sessionStorage.setItem('myListsSort', key);
      sessionStorage.setItem('myListsSortDir', 'desc');
    }
  }

  const handleShowDetail = useCallback((movie) => setSelectedMovie(movie), []);
  const handleCloseDetail = useCallback(() => setSelectedMovie(null), []);

  const sorted = sortMovies(movies, sortKey, sortDir, detailsCache);
  const isGrouped = GROUPED_SORTS.includes(sortKey) && !detailsLoading;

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
        <IconBtn
          $active={sortOpen}
          onClick={() => setSortOpen((o) => !o)}
          title="Sort"
          style={{ marginLeft: 'auto' }}
        >
          <i className="fa-solid fa-arrow-up-wide-short" />
        </IconBtn>
        <GridToggleBtn
          onClick={() => setCols((c) => { const next = c === 2 ? 3 : 2; sessionStorage.setItem('myListsCols', next); return next; })}
          title="Toggle grid size"
        >
          <i className={cols === 2 ? 'fa-solid fa-table-cells' : 'fa-solid fa-table-cells-large'} />
        </GridToggleBtn>
      </TabRow>

      {sortOpen && (
        <SortPanel>
          {SORT_OPTIONS.map(({ key, label, reversible }) => {
            const active = key === sortKey;
            const loading = active && NEEDS_DETAILS.includes(key) && detailsLoading;
            return (
              <SortChip key={key} $active={active} onClick={() => handleSort(key, reversible)}>
                {loading
                  ? <i className="fa-solid fa-circle-notch fa-spin" style={{ fontSize: 11 }} />
                  : active && reversible
                    ? <i className={`fa-solid fa-arrow-${sortDir === 'desc' ? 'down' : 'up'}`} style={{ fontSize: 11 }} />
                    : null}
                {label}
              </SortChip>
            );
          })}
        </SortPanel>
      )}

      {movies.length === 0 ? (
        <EmptyState
          icon="—"
          message={
            tab === 'seen'
              ? 'No films marked as seen yet.'
              : 'Your queue is empty.'
          }
        />
      ) : isGrouped ? (
        groupMovies(sorted, sortKey, detailsCache).map(({ label, movies: gMovies }) => (
          <React.Fragment key={label}>
            <SectionHeader>{label}</SectionHeader>
            <Grid $cols={cols}>
              {gMovies.map((movie) => (
                <ListCard key={movie.movieId} movie={movie} onShowDetail={handleShowDetail} />
              ))}
            </Grid>
          </React.Fragment>
        ))
      ) : (
        <Grid $cols={cols}>
          {sorted.map((movie) => (
            <ListCard key={movie.movieId} movie={movie} onShowDetail={handleShowDetail} />
          ))}
        </Grid>
      )}
    </Page>
  );
}
