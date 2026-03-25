import React, { useState } from 'react';
import styled from 'styled-components';
import { AnimatePresence } from 'framer-motion';
import { theme } from '../theme';
import { IMG_BASE, formatMovie } from '../api/tmdb';
import { useMovieLists } from '../contexts/MovieListContext';
import MovieDetailModal from './MovieDetailModal';

const POSTER_H = 249;

const Card = styled.div`
  background: ${theme.bgCard};
  overflow: hidden;
  display: flex;
  flex-direction: row;
  border-radius: ${theme.radiusCard};
  padding: 8px;
  gap: 8px;
  align-items: flex-start;
  max-height: ${POSTER_H + 16}px;
  cursor: pointer;
  transition: background 0.15s;
  &:hover {
    background: ${theme.bgCardHover};
  }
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
  overflow: hidden;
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
  padding: 8px 8px;
  overflow: hidden;
`;

const Title = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 24px;
  font-weight: 400;
  color: ${theme.text};
  line-height: 1.1;
  letter-spacing: -0.01em;
  margin-bottom: -8px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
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

const GenreTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`;

const GenreTag = styled.span`
  font-family: ${theme.font};
  font-size: 11px;
  color: ${theme.textMuted};
  background: rgba(255, 242, 212, 0.07);
  border-radius: ${theme.radiusSm};
  padding: 1px 7px 3px;
`;

const ActionBtn = styled.button`
  flex: 1;
  padding: 10px 8px;
  border-radius: ${theme.radius};
  border: none;
  background: ${(p) => p.$bg || 'rgba(255,242,212,0.1)'};
  color: ${(p) => p.$color || theme.text};
  font-size: 12px;
  font-family: ${theme.font};
  cursor: pointer;
  transition: opacity 0.1s;
  white-space: nowrap;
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
  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
`;

export default function MovieCard({ movie, showActions = true }) {
  const { isInSeen, isInWatchlist, addToSeen, addToWatchlist, removeFromSeen, removeFromWatchlist } =
    useMovieLists();
  const [loading, setLoading] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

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
    <>
    <AnimatePresence>
      {showDetail && (
        <MovieDetailModal movie={movie} onClose={() => setShowDetail(false)} />
      )}
    </AnimatePresence>
    <Card onClick={() => setShowDetail(true)}>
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
        <BottomContent>
          <Title>{formatted.title}</Title>
          <Meta>
            {year && <MetaYear>{year}</MetaYear>}
            {year && formatted.voteAverage > 0 && <MetaDash>–</MetaDash>}
            {formatted.voteAverage > 0 && (
              <Rating><i className="fa-solid fa-star" style={{ fontSize: 11 }} /> {formatted.voteAverage.toFixed(1)}</Rating>
            )}
          </Meta>
          {formatted.genres.length > 0 && (
            <GenreTags>
              {formatted.genres.slice(0, 2).map((g) => (
                <GenreTag key={g}>{g}</GenreTag>
              ))}
            </GenreTags>
          )}
        </BottomContent>

        {showActions && (
          <ActionsRow onClick={(e) => e.stopPropagation()}>
            {inSeen ? (
              <ActionBtn
                $color={theme.seen}
                $bg={theme.seenBg}
                disabled={loading}
                onClick={() => handle(() => removeFromSeen(formatted.movieId))}
              >
                <i className="fa-solid fa-check" /> Seen
              </ActionBtn>
            ) : (
              <ActionBtn
                disabled={loading}
                onClick={() => handle(() => addToSeen(formatted))}
              >
                Seen
              </ActionBtn>
            )}
            {inWatchlist ? (
              <ActionBtn
                $color={theme.watchlist}
                $bg={theme.watchlistBg}
                disabled={loading}
                onClick={() =>
                  handle(() => removeFromWatchlist(formatted.movieId))
                }
              >
                <i className="fa-solid fa-check" /> Queue
              </ActionBtn>
            ) : (
              <ActionBtn
                $color={theme.accent}
                $bg={'rgba(254,178,0,0.1)'}
                disabled={loading || inSeen}
                onClick={() => handle(() => addToWatchlist(formatted))}
              >
                <i className="fa-solid fa-plus" /> Queue
              </ActionBtn>
            )}
          </ActionsRow>
        )}
      </InfoSide>
    </Card>
    </>
  );
}
