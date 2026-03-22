import React, { useState } from 'react';
import styled from 'styled-components';
import { theme } from '../theme';
import { IMG_BASE, formatMovie } from '../api/tmdb';
import { useMovieLists } from '../contexts/MovieListContext';

const Card = styled.div`
  background: ${theme.bgCard};
  overflow: hidden;
  display: flex;
  flex-direction: column;
  border: 1px solid ${theme.border};
  transition: background 0.1s;
  &:hover {
    background: ${theme.bgCardHover};
  }
`;

const PosterWrapper = styled.div`
  position: relative;
  aspect-ratio: 2/3;
  background: ${theme.bgInput};
  overflow: hidden;
`;

const Poster = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

const NoPoster = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${theme.textMuted};
  font-size: 10px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-align: center;
  padding: 16px;
`;

const Badge = styled.div`
  position: absolute;
  top: 6px;
  right: 6px;
  padding: 2px 6px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  background: ${(p) => (p.$type === 'seen' ? theme.seenBg : theme.watchlistBg)};
  color: ${(p) => (p.$type === 'seen' ? theme.seen : theme.watchlist)};
  border: 1px solid ${(p) => (p.$type === 'seen' ? theme.seen : theme.watchlist)};
`;

const Info = styled.div`
  padding: 8px 10px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const Title = styled.div`
  font-size: 10px;
  font-weight: 700;
  color: ${theme.text};
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const Meta = styled.div`
  font-size: 10px;
  color: ${theme.textMuted};
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Rating = styled.span`
  color: ${theme.accent};
  font-weight: 700;
`;

const Actions = styled.div`
  padding: 8px 10px;
  display: flex;
  gap: 4px;
  border-top: 1px solid ${theme.border};
`;

const ActionBtn = styled.button`
  flex: 1;
  padding: 5px 4px;
  border: 1px solid ${(p) => p.$borderColor || theme.border};
  background: ${(p) => p.$bg || 'transparent'};
  color: ${(p) => p.$color || theme.textMuted};
  font-size: 9px;
  font-weight: 700;
  font-family: ${theme.font};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: opacity 0.1s;
  white-space: nowrap;
  &:hover {
    opacity: 0.7;
  }
  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

export default function MovieCard({ movie, showActions = true }) {
  const { isInSeen, isInWatchlist, addToSeen, addToWatchlist, removeFromSeen, removeFromWatchlist } =
    useMovieLists();
  const [loading, setLoading] = useState(false);

  const formatted = formatMovie(movie);
  const inSeen = isInSeen(formatted.movieId);
  const inWatchlist = isInWatchlist(formatted.movieId);
  const year = formatted.releaseDate?.slice(0, 4);

  async function handle(fn) {
    setLoading(true);
    try {
      await fn();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <PosterWrapper>
        {formatted.posterPath ? (
          <Poster
            src={`${IMG_BASE}${formatted.posterPath}`}
            alt={formatted.title}
            loading="lazy"
          />
        ) : (
          <NoPoster>{formatted.title}</NoPoster>
        )}
        {inSeen && <Badge $type="seen">Seen</Badge>}
        {!inSeen && inWatchlist && (
          <Badge $type="watchlist">Queue</Badge>
        )}
      </PosterWrapper>

      <Info>
        <Title>{formatted.title}</Title>
        <Meta>
          {year && <span>{year}</span>}
          {formatted.voteAverage > 0 && (
            <Rating>{formatted.voteAverage.toFixed(1)}</Rating>
          )}
        </Meta>
      </Info>

      {showActions && (
        <Actions>
          {inSeen ? (
            <ActionBtn
              $bg={theme.seenBg}
              $color={theme.seen}
              $borderColor={theme.seen}
              disabled={loading}
              onClick={() => handle(() => removeFromSeen(formatted.movieId))}
            >
              ✓ Seen
            </ActionBtn>
          ) : (
            <ActionBtn
              $bg={theme.seenBg}
              $color={theme.seen}
              $borderColor={theme.seen}
              disabled={loading}
              onClick={() => handle(() => addToSeen(formatted))}
            >
              Mark Seen
            </ActionBtn>
          )}
          {inWatchlist ? (
            <ActionBtn
              $bg={theme.watchlistBg}
              $color={theme.watchlist}
              $borderColor={theme.watchlist}
              disabled={loading}
              onClick={() =>
                handle(() => removeFromWatchlist(formatted.movieId))
              }
            >
              ✓ Queue
            </ActionBtn>
          ) : (
            <ActionBtn
              disabled={loading || inSeen}
              onClick={() => handle(() => addToWatchlist(formatted))}
            >
              + Queue
            </ActionBtn>
          )}
        </Actions>
      )}
    </Card>
  );
}
