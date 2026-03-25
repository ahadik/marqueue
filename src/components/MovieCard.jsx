import React, { useState } from 'react';
import styled from 'styled-components';
import { AnimatePresence } from 'framer-motion';
import { theme } from '../theme';
import { IMG_BASE, formatMovie } from '../api/tmdb';
import { useMovieLists } from '../contexts/MovieListContext';
import { useFriendSignals } from '../contexts/FriendSignalsContext';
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
  flex: 1;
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
  -webkit-line-clamp: ${(p) => p.$clamp || 4};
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

const FriendSignals = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: auto;
  padding-bottom: 8px;
`;

const SignalRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6px;
`;

const SignalLabel = styled.span`
  font-family: ${theme.font};
  font-size: 11px;
  color: ${theme.textMuted};
  line-height: 1.3;
  opacity: 0.7;
`;

const AvatarRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

const SignalAvatar = styled.img`
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1.5px solid ${theme.bgCard};
  object-fit: cover;
  display: block;
  flex-shrink: 0;
  &:not(:first-child) {
    margin-left: -6px;
  }
`;

const SignalAvatarFallback = styled.div`
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1.5px solid ${theme.bgCard};
  background: ${theme.bgInput};
  color: ${theme.text};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-family: ${theme.font};
  font-weight: 500;
  flex-shrink: 0;
  &:not(:first-child) {
    margin-left: -6px;
  }
`;

const OverflowBubble = styled.div`
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1.5px solid ${theme.bgCard};
  background: ${theme.bgInput};
  color: ${theme.textMuted};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-family: ${theme.font};
  flex-shrink: 0;
  margin-left: -6px;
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

function formatFriendNames(friends, verb) {
  const names = friends.map((f) => {
    const name = f.displayName || 'Someone';
    return name.split(' ')[0]; // first name only
  });

  if (names.length === 1) return `${names[0]} ${verb}`;
  if (names.length === 2) return `${names[0]} & ${names[1]} ${verb}`;
  if (names.length === 3) return `${names[0]}, ${names[1]} & ${names[2]} ${verb}`;
  const shown = names.slice(0, 2);
  return `${shown.join(', ')} +${names.length - 2} ${verb}`;
}

function FriendAvatars({ friends }) {
  const visible = friends.slice(0, 3);
  const overflow = friends.length - 3;

  return (
    <AvatarRow>
      {visible.map((f) =>
        f.photoURL ? (
          <SignalAvatar
            key={f.uid}
            src={f.photoURL}
            alt={f.displayName || ''}
          />
        ) : (
          <SignalAvatarFallback key={f.uid}>
            {(f.displayName || '?')[0].toUpperCase()}
          </SignalAvatarFallback>
        )
      )}
      {overflow > 0 && <OverflowBubble>+{overflow}</OverflowBubble>}
    </AvatarRow>
  );
}

export default function MovieCard({ movie, showActions = true }) {
  const { isInSeen, isInWatchlist, addToSeen, addToWatchlist, removeFromSeen, removeFromWatchlist } =
    useMovieLists();
  const { signalMap } = useFriendSignals();
  const [loading, setLoading] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  const formatted = formatMovie(movie);
  const inSeen = isInSeen(formatted.movieId);
  const inWatchlist = isInWatchlist(formatted.movieId);
  const year = formatted.releaseDate?.slice(0, 4);

  const signals = signalMap.get(String(formatted.movieId));
  const wantToWatch = signals?.wantToWatch || [];
  const haveSeen = signals?.haveSeen || [];
  const hasSignals = wantToWatch.length > 0 || haveSeen.length > 0;
  const signalCount = (wantToWatch.length > 0 ? 1 : 0) + (haveSeen.length > 0 ? 1 : 0);
  const titleClamp = signalCount >= 2 ? 3 : 4;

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
          <Title $clamp={titleClamp}>{formatted.title}</Title>
          <Meta>
            {year && <MetaYear>{year}</MetaYear>}
            {year && formatted.voteAverage > 0 && <MetaDash>–</MetaDash>}
            {formatted.voteAverage > 0 && (
              <Rating><i className="fa-solid fa-star" style={{ fontSize: 11 }} /> {formatted.voteAverage.toFixed(1)}</Rating>
            )}
          </Meta>
          {hasSignals && (
            <FriendSignals>
              {wantToWatch.length > 0 && (
                <SignalRow>
                  <FriendAvatars friends={wantToWatch} />
                  <SignalLabel>{formatFriendNames(wantToWatch, wantToWatch.length === 1 ? 'wants to watch' : 'want to watch')}</SignalLabel>
                </SignalRow>
              )}
              {haveSeen.length > 0 && (
                <SignalRow>
                  <FriendAvatars friends={haveSeen} />
                  <SignalLabel>{formatFriendNames(haveSeen, haveSeen.length === 1 ? 'has seen' : 'have seen')}</SignalLabel>
                </SignalRow>
              )}
            </FriendSignals>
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
