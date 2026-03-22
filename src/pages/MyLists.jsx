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
  gap: 0;
  margin-bottom: 24px;
  border-bottom: 1px solid ${theme.border};
`;

const Tab = styled.button`
  padding: 8px 20px;
  border: none;
  border-bottom: 2px solid ${(p) => (p.$active ? theme.text : 'transparent')};
  background: none;
  cursor: pointer;
  font-size: 10px;
  font-weight: 700;
  font-family: ${theme.font};
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: ${(p) => (p.$active ? theme.text : theme.textMuted)};
  margin-bottom: -1px;
  transition: color 0.1s;
  &:hover {
    color: ${theme.text};
  }
`;

const Count = styled.span`
  font-size: 9px;
  color: ${theme.textMuted};
  margin-left: 6px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1px;
  border: 1px solid ${theme.border};
`;

const Card = styled.div`
  background: ${theme.bgCard};
  overflow: hidden;
  position: relative;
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
`;

const NoPoster = styled.div`
  width: 100%;
  aspect-ratio: 2/3;
  background: ${theme.bgInput};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${theme.textMuted};
  font-size: 10px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 12px;
  text-align: center;
  box-sizing: border-box;
`;

const CardInfo = styled.div`
  padding: 8px 10px;
  border-top: 1px solid ${theme.border};
`;

const CardTitle = styled.div`
  font-size: 10px;
  font-weight: 700;
  color: ${theme.text};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  margin-bottom: 8px;
  line-height: 1.4;
`;

const RemoveBtn = styled.button`
  width: 100%;
  background: transparent;
  color: ${theme.danger};
  border: 1px solid ${theme.danger};
  padding: 4px;
  font-size: 9px;
  font-weight: 700;
  font-family: ${theme.font};
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition: opacity 0.1s;
  &:hover {
    opacity: 0.7;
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
          onClick={() => setTab('seen')}
        >
          Seen
          <Count>{seen.length}</Count>
        </Tab>
        <Tab
          $active={tab === 'watchlist'}
          onClick={() => setTab('watchlist')}
        >
          Queue
          <Count>{watchlist.length}</Count>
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
            <ListCard key={movie.movieId} movie={movie} onRemove={onRemove} />
          ))}
        </Grid>
      )}
    </Page>
  );
}
