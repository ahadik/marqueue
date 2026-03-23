import React, { useState } from 'react';
import styled from 'styled-components';
import { theme } from '../theme';
import { IMG_BASE, formatMovie } from '../api/tmdb';
import { useMovieLists } from '../contexts/MovieListContext';

const Card = styled.div`
  background: ${theme.bgCard};
  overflow: hidden;
  display: flex;
  flex-direction: row;
  border-radius: ${theme.radius};
  transition: background 0.1s;
  &:hover {
    background: ${theme.bgCardHover};
  }

  @media (min-width: 640px) {
    flex-direction: column;
  }
`;

const PosterWrapper = styled.div`
  position: relative;
  width: 42%;
  flex-shrink: 0;
  aspect-ratio: 2/3;
  background: ${theme.bgInput};
  overflow: hidden;

  @media (min-width: 640px) {
    width: 100%;
  }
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
  left: 6px;
  padding: 2px 6px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  border-radius: ${theme.radiusSm};
  background: ${(p) => (p.$type === 'seen' ? theme.seenBg : theme.watchlistBg)};
  color: ${(p) => (p.$type === 'seen' ? theme.seen : theme.watchlist)};
  border: 1px solid ${(p) => (p.$type === 'seen' ? theme.seen : theme.watchlist)};
`;

const InfoSide = styled.div`
  flex: 1;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 0;
`;

const ActionsRow = styled.div`
  display: flex;
  gap: 6px;
  justify-content: flex-end;
`;

const BottomContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const Title = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: clamp(16px, 3.5vw, 24px);
  font-weight: 400;
  color: ${theme.text};
  line-height: 1.2;

  @media (min-width: 640px) {
    font-size: clamp(14px, 1.4vw, 20px);
  }
`;

const Meta = styled.div`
  font-size: 11px;
  color: ${theme.textMuted};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const Rating = styled.span`
  color: ${theme.accent};
  font-weight: 700;
`;

const ActionBtn = styled.button`
  padding: 5px 10px;
  border-radius: ${theme.radiusSm};
  border: 1px solid ${(p) => p.$borderColor || 'rgba(240,236,227,0.35)'};
  background: transparent;
  color: ${(p) => p.$color || theme.text};
  font-size: 10px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: opacity 0.1s;
  white-space: nowrap;
  &:hover {
    opacity: 0.7;
  }
  &:disabled {
    opacity: 0.35;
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

      <InfoSide>
        {showActions && (
          <ActionsRow>
            {inSeen ? (
              <ActionBtn
                $color={theme.seen}
                $borderColor={theme.seen}
                disabled={loading}
                onClick={() => handle(() => removeFromSeen(formatted.movieId))}
              >
                ✓ seen
              </ActionBtn>
            ) : (
              <ActionBtn
                disabled={loading}
                onClick={() => handle(() => addToSeen(formatted))}
              >
                mark seen
              </ActionBtn>
            )}
            {inWatchlist ? (
              <ActionBtn
                $color={theme.watchlist}
                $borderColor={theme.watchlist}
                disabled={loading}
                onClick={() =>
                  handle(() => removeFromWatchlist(formatted.movieId))
                }
              >
                ✓ queue
              </ActionBtn>
            ) : (
              <ActionBtn
                $color={theme.accent}
                $borderColor={theme.accent}
                disabled={loading || inSeen}
                onClick={() => handle(() => addToWatchlist(formatted))}
              >
                + queue
              </ActionBtn>
            )}
          </ActionsRow>
        )}

        <BottomContent>
          <Title>{formatted.title}</Title>
          <Meta>
            {year && <span>{year}</span>}
            {year && formatted.voteAverage > 0 && <span>–</span>}
            {formatted.voteAverage > 0 && (
              <Rating>{formatted.voteAverage.toFixed(1)}</Rating>
            )}
          </Meta>
        </BottomContent>
      </InfoSide>
    </Card>
  );
}
