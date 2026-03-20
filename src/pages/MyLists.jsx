import React, { useState } from 'react';
import styled from 'styled-components';
import { theme } from '../theme';
import { useMovieLists } from '../contexts/MovieListContext';
import { IMG_BASE } from '../api/tmdb';
import EmptyState from '../components/EmptyState';

const Page = styled.div`
  padding: calc(${theme.headerHeight} + 32px) 24px 48px;
  max-width: 1200px;
  margin: 0 auto;
`;

const TabRow = styled.div`
  display: flex;
  gap: 4px;
  margin-bottom: 32px;
  border-bottom: 1px solid ${theme.border};
  padding-bottom: 0;
`;

const Tab = styled.button`
  padding: 10px 20px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  color: ${(p) => (p.$active ? theme.text : theme.textMuted)};
  border-bottom: 2px solid
    ${(p) =>
      p.$active
        ? p.$tab === 'seen'
          ? theme.seen
          : theme.watchlist
        : 'transparent'};
  transition: color 0.15s, border-color 0.15s;
  margin-bottom: -1px;
  &:hover {
    color: ${theme.text};
  }
`;

const Count = styled.span`
  background: ${theme.bgInput};
  color: ${theme.textMuted};
  font-size: 12px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 20px;
  margin-left: 6px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;
`;

const Card = styled.div`
  background: ${theme.bgCard};
  border-radius: ${theme.radius};
  overflow: hidden;
  border: 1px solid ${theme.border};
  position: relative;
`;

const Poster = styled.img`
  width: 100%;
  aspect-ratio: 2/3;
  object-fit: cover;
  display: block;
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
  padding: 12px;
  text-align: center;
  box-sizing: border-box;
`;

const CardInfo = styled.div`
  padding: 10px 12px;
`;

const CardTitle = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: ${theme.text};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 8px;
`;

const RemoveBtn = styled.button`
  width: 100%;
  background: ${theme.dangerBg};
  color: ${theme.danger};
  border: 1px solid ${theme.danger};
  border-radius: ${theme.radiusSm};
  padding: 5px;
  font-size: 12px;
  cursor: pointer;
  transition: opacity 0.15s;
  &:hover {
    opacity: 0.8;
  }
`;

function ListCard({ movie, onRemove }) {
  return (
    <Card>
      {movie.posterPath ? (
        <Poster src={`${IMG_BASE}${movie.posterPath}`} alt={movie.title} loading="lazy" />
      ) : (
        <NoPoster>{movie.title}</NoPoster>
      )}
      <CardInfo>
        <CardTitle>{movie.title}</CardTitle>
        <RemoveBtn onClick={() => onRemove(movie.movieId)}>Remove</RemoveBtn>
      </CardInfo>
    </Card>
  );
}

export default function MyLists() {
  const [tab, setTab] = useState('seen');
  const { seen, watchlist, removeFromSeen, removeFromWatchlist } = useMovieLists();

  const movies = tab === 'seen' ? seen : watchlist;
  const onRemove = tab === 'seen' ? removeFromSeen : removeFromWatchlist;

  return (
    <Page>
      <TabRow>
        <Tab
          $active={tab === 'seen'}
          $tab="seen"
          onClick={() => setTab('seen')}
        >
          Seen
          <Count>{seen.length}</Count>
        </Tab>
        <Tab
          $active={tab === 'watchlist'}
          $tab="watchlist"
          onClick={() => setTab('watchlist')}
        >
          Watchlist
          <Count>{watchlist.length}</Count>
        </Tab>
      </TabRow>

      {movies.length === 0 ? (
        <EmptyState
          icon={tab === 'seen' ? '🎥' : '📋'}
          message={
            tab === 'seen'
              ? 'No movies marked as seen yet. Start searching to track what you\'ve watched!'
              : 'Your watchlist is empty. Add movies you want to see!'
          }
        />
      ) : (
        <Grid>
          {movies.map((movie) => (
            <ListCard key={movie.movieId} movie={movie} onRemove={onRemove} />
          ))}
        </Grid>
      )}
    </Page>
  );
}
