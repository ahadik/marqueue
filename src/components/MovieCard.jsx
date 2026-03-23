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
  border-radius: ${theme.radiusCard};
  padding: 8px;
  gap: 8px;
  align-items: flex-end;
`;

const PosterWrapper = styled.div`
  position: relative;
  width: 166px;
  height: 249px;
  flex-shrink: 0;
  background: ${theme.bgInput};
  overflow: hidden;
  border-radius: ${theme.radius};
`;

const Poster = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  border-radius: ${theme.radius};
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

const InfoSide = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-self: stretch;
  min-width: 0;
`;

const ActionsRow = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
`;

const BottomContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 4px;
`;

const Title = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 30px;
  font-weight: 400;
  color: ${theme.text};
  line-height: 36px;
  letter-spacing: -0.01em;
`;

const Meta = styled.div`
  font-family: ${theme.font};
  font-size: 14px;
  color: ${theme.text};
  display: flex;
  align-items: center;
  gap: 8px;
`;

const MetaYear = styled.span`
  opacity: 0.5;
`;

const MetaDash = styled.span``;

const Rating = styled.span`
  color: ${theme.ratingOrange};
`;

const ActionBtn = styled.button`
  flex: 1;
  padding: 10px 8px;
  border-radius: ${theme.radius};
  border: 1px solid ${(p) => p.$borderColor || 'rgba(255,242,212,0.6)'};
  background: transparent;
  color: ${(p) => p.$color || theme.text};
  font-size: 12px;
  font-family: ${theme.font};
  cursor: pointer;
  transition: opacity 0.1s;
  white-space: nowrap;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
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
                $borderColor={theme.accentMuted}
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
            {year && <MetaYear>{year}</MetaYear>}
            {year && formatted.voteAverage > 0 && <MetaDash>–</MetaDash>}
            {formatted.voteAverage > 0 && (
              <Rating>{formatted.voteAverage.toFixed(1)}</Rating>
            )}
          </Meta>
        </BottomContent>
      </InfoSide>
    </Card>
  );
}
