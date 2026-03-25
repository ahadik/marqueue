import React, { useState } from 'react';
import styled from 'styled-components';
import { theme } from '../theme';
import { useMovieLists } from '../contexts/MovieListContext';
import { IMG_BASE } from '../api/tmdb';
import EmptyState from '../components/EmptyState';

const Page = styled.div`
  padding: calc(${theme.headerHeight} + 32px) 8px 48px;
  max-width: 1200px;
  @media (min-width: 600px) {
    padding-top: calc(${theme.headerHeight} + 48px);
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
  padding: 0 8px;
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
  display: flex;
  flex-direction: column;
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
  border-radius: ${theme.radius} ${theme.radius} 0 0;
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
`;

const CardInfo = styled.div`
  padding: 10px 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const CardTitle = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 18px;
  font-weight: 400;
  color: ${theme.text};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 10px;
  line-height: 1.3;
`;

const ButtonRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: auto;
`;

const CardBtn = styled.button`
  width: 100%;
  background: ${(p) => p.$bg || 'rgba(255,242,212,0.1)'};
  color: ${(p) => p.$color || theme.text};
  border: none;
  border-radius: ${theme.radiusSm};
  padding: 8px;
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: opacity 0.1s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  i {
    font-size: 14px;
    position: relative;
    top: 0.5px;
  }
  &:hover {
    opacity: 0.7;
  }
`;

function ListCard({ movie, onRemove, onMarkSeen, onAddToQueue, isQueue, isSeen }) {
  return (
    <Card>
      {movie.posterPath ? (
        <Poster src={`${IMG_BASE}${movie.posterPath}`} alt={movie.title} loading="lazy" />
      ) : (
        <NoPoster>{movie.title}</NoPoster>
      )}
      <CardInfo>
        <CardTitle>{movie.title}</CardTitle>
        <ButtonRow>
          {isQueue && (
            isSeen ? (
              <CardBtn $color={theme.seen} $bg={theme.seenBg} onClick={() => onMarkSeen(movie)}>
                <i className="fa-solid fa-check" /> Seen
              </CardBtn>
            ) : (
              <CardBtn onClick={() => onMarkSeen(movie)}>
                Seen
              </CardBtn>
            )
          )}
          {!isQueue && (
            <CardBtn $color={theme.accent} $bg={'rgba(254,178,0,0.1)'} onClick={() => onAddToQueue(movie)}>
              <i className="fa-solid fa-plus" /> Queue
            </CardBtn>
          )}
          <CardBtn $color={theme.danger} $bg={theme.dangerBg} onClick={() => onRemove(movie.movieId)}>
            Remove
          </CardBtn>
        </ButtonRow>
      </CardInfo>
    </Card>
  );
}

export default function MyLists() {
  const [tab, setTab] = useState('watchlist');
  const { seen, watchlist, removeFromSeen, removeFromWatchlist, addToSeen, addToWatchlist, isInSeen } = useMovieLists();

  const movies = tab === 'seen' ? seen : watchlist;
  const onRemove = tab === 'seen' ? removeFromSeen : removeFromWatchlist;
  const isQueue = tab === 'watchlist';

  async function handleMarkSeen(movie) {
    await addToSeen(movie);
    await removeFromWatchlist(movie.movieId);
  }

  async function handleAddToQueue(movie) {
    await addToWatchlist(movie);
    await removeFromSeen(movie.movieId);
  }

  return (
    <Page>
      <TabRow>
        <Tab
          $active={tab === 'watchlist'}
          onClick={() => setTab('watchlist')}
        >
          Queue
          <Count>{watchlist.length}</Count>
        </Tab>
        <Tab
          $active={tab === 'seen'}
          onClick={() => setTab('seen')}
        >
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
              onRemove={onRemove}
              onMarkSeen={handleMarkSeen}
              onAddToQueue={handleAddToQueue}
              isQueue={isQueue}
              isSeen={isInSeen(movie.movieId)}
            />
          ))}
        </Grid>
      )}
    </Page>
  );
}
