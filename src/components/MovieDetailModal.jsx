import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { motion, animate, useDragControls, useMotionValue, useTransform } from 'framer-motion';
import { theme } from '../theme';
import { IMG_BASE, PROVIDER_LOGO_BASE, getMovieDetails, getWatchProviders, formatMovie } from '../api/tmdb';
import { useMovieLists } from '../contexts/MovieListContext';
import { useFriendSignals } from '../contexts/FriendSignalsContext';
import { useActorView } from '../contexts/ActorViewContext';

const Overlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0;
`;

const Backdrop = styled(motion.div)`
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.88);
`;

const Sheet = styled(motion.div)`
  background: ${theme.bgCard};
  border-radius: 24px 24px 0 0;
  width: 100%;
  max-width: 800px;
  max-height: calc(100dvh - 24px - env(safe-area-inset-top, 0px));
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 1;
`;

const ScrollWrap = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 32px;
    background: linear-gradient(to top, transparent, ${theme.bgCard});
    pointer-events: none;
    z-index: 1;
    opacity: ${(p) => (p.$scrolled ? 1 : 0)};
    transition: opacity 0.2s;
  }
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 64px;
    background: linear-gradient(to bottom, transparent, ${theme.bgCard});
    pointer-events: none;
    z-index: 1;
  }
`;

const ScrollContent = styled.div`
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
`;

const HandleZone = styled.div`
  padding: 16px 0 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  cursor: grab;
  touch-action: none;
  &:active { cursor: grabbing; }
`;

const HandlePill = styled.div`
  width: 36px;
  height: 4px;
  background: rgba(255, 242, 212, 0.2);
  border-radius: 2px;
`;

const PosterRow = styled.div`
  display: flex;
  gap: 16px;
  padding: 20px 20px 0;
  align-items: flex-start;
  @media (min-width: 600px) {
    padding: 20px 32px 0;
  }
`;

const Poster = styled.img`
  width: 110px;
  height: 165px;
  object-fit: cover;
  border-radius: ${theme.radius};
  flex-shrink: 0;
`;

const NoPoster = styled.div`
  width: 110px;
  height: 165px;
  background: ${theme.bgInput};
  border-radius: ${theme.radius};
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${theme.textMuted};
  font-size: 10px;
  text-align: center;
  padding: 12px;
`;

const PosterMeta = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
  min-width: 0;
`;

const Title = styled.h2`
  font-family: ${theme.fontDisplay};
  font-size: 26px;
  font-weight: 400;
  color: ${theme.text};
  line-height: 1.15;
  letter-spacing: -0.01em;
  margin: 0;
`;

const MetaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-family: ${theme.font};
  font-size: 13px;
  color: ${theme.textMuted};
`;

const MetaDot = styled.span`
  opacity: 0.4;
`;

const Rating = styled.span`
  color: ${theme.ratingOrange};
  font-weight: 500;
`;

const Body = styled.div`
  padding: 20px 20px 80px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  @media (min-width: 600px) {
    padding: 20px 32px 80px;
  }
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SectionLabel = styled.div`
  font-family: ${theme.font};
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${theme.textFaded};
`;

const SectionValue = styled.div`
  font-family: ${theme.font};
  font-size: 14px;
  color: ${theme.text};
  line-height: 1.5;
`;

const Overview = styled.div`
  font-family: ${theme.font};
  font-size: 14px;
  color: ${theme.textMuted};
  line-height: 1.6;
`;

const CastList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const CastChip = styled.button`
  background: rgba(255, 242, 212, 0.07);
  border-radius: ${theme.radiusSm};
  padding: 3px 9px;
  font-family: ${theme.font};
  font-size: 12px;
  color: ${theme.textMuted};
  border: none;
  cursor: pointer;
  text-decoration: underline;
  &:hover { background: rgba(255, 242, 212, 0.13); }
  &:active { opacity: 0.6; }
`;

const GenreList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`;

const GenreChip = styled.div`
  background: rgba(255, 242, 212, 0.07);
  border-radius: ${theme.radiusSm};
  padding: 3px 9px;
  font-family: ${theme.font};
  font-size: 12px;
  color: ${theme.textMuted};
`;

const StreamingList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const StreamingChip = styled.a`
  display: flex;
  align-items: center;
  gap: 7px;
  background: rgba(255, 242, 212, 0.07);
  border-radius: ${theme.radiusSm};
  padding: 5px 10px 5px 5px;
  font-family: ${theme.font};
  font-size: 12px;
  color: ${theme.textMuted};
  text-decoration: none;
  cursor: ${(p) => (p.href ? 'pointer' : 'default')};
  pointer-events: ${(p) => (p.href ? 'auto' : 'none')};
  &:hover { background: ${(p) => (p.href ? 'rgba(255, 242, 212, 0.13)' : 'rgba(255, 242, 212, 0.07)')}; }
  &:active { opacity: ${(p) => (p.href ? 0.6 : 1)}; }
`;

const ProviderLogo = styled.img`
  width: 22px;
  height: 22px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
`;

const ActionsRow = styled.div`
  display: flex;
  gap: 8px;
  padding: 12px 20px calc(32px + env(safe-area-inset-bottom, 0px));
  background: ${theme.bgCard};
  flex-shrink: 0;
`;

const ActionBtn = styled.button`
  flex: 1;
  padding: 14px 8px;
  border-radius: ${theme.radius};
  border: none;
  background: ${(p) => p.$bg || 'rgba(255,242,212,0.1)'};
  color: ${(p) => p.$color || theme.text};
  font-size: 14px;
  font-family: ${theme.font};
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
  &:hover { opacity: 0.7; }
  &:disabled { opacity: 0.35; cursor: default; }
`;

const FriendSignalsSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SignalRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const SignalAvatarRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
`;

const SignalAvatar = styled.img`
  width: 24px;
  height: 24px;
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
  width: 24px;
  height: 24px;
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

const SignalOverflow = styled.div`
  width: 24px;
  height: 24px;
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

const SignalLabel = styled.span`
  font-family: ${theme.font};
  font-size: 13px;
  color: ${theme.textMuted};
  line-height: 1.3;
`;

const Skeleton = styled.div`
  background: linear-gradient(90deg, ${theme.bgInput} 25%, rgba(255,242,212,0.05) 50%, ${theme.bgInput} 75%);
  background-size: 200% 100%;
  border-radius: ${theme.radiusSm};
  height: ${(p) => p.$h || '14px'};
  width: ${(p) => p.$w || '100%'};
`;

function formatFriendNames(friends, verb) {
  const names = friends.map((f) => (f.displayName || 'Someone').split(' ')[0]);
  if (names.length === 1) return `${names[0]} ${verb}`;
  if (names.length === 2) return `${names[0]} & ${names[1]} ${verb}`;
  if (names.length === 3) return `${names[0]}, ${names[1]} & ${names[2]} ${verb}`;
  const shown = names.slice(0, 2);
  return `${shown.join(', ')} +${names.length - 2} ${verb}`;
}

function DetailFriendAvatars({ friends }) {
  const visible = friends.slice(0, 3);
  const overflow = friends.length - 3;
  return (
    <SignalAvatarRow>
      {visible.map((f) =>
        f.photoURL ? (
          <SignalAvatar key={f.uid} src={f.photoURL} alt={f.displayName || ''} />
        ) : (
          <SignalAvatarFallback key={f.uid}>
            {(f.displayName || '?')[0].toUpperCase()}
          </SignalAvatarFallback>
        )
      )}
      {overflow > 0 && <SignalOverflow>+{overflow}</SignalOverflow>}
    </SignalAvatarRow>
  );
}

export default function MovieDetailModal({ movie, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isInSeen, isInWatchlist, addToSeen, addToWatchlist, removeFromSeen, removeFromWatchlist } =
    useMovieLists();
  const { signalMap } = useFriendSignals();
  const { openActorView } = useActorView();
  const [providers, setProviders] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const dragControls = useDragControls();
  const sheetRef = useRef(null);
  const scrollRef = useRef(null);
  const dragY = useMotionValue(0);
  const scrimOpacity = useTransform(dragY, [0, 400], [1, 0], { clamp: true });

  const formatted = formatMovie(movie);
  const inSeen = isInSeen(formatted.movieId);
  const inWatchlist = isInWatchlist(formatted.movieId);

  useEffect(() => {
    let cancelled = false;
    getMovieDetails(formatted.movieId)
      .then((d) => { if (!cancelled) { setDetails(d); setLoading(false); } })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [formatted.movieId]);

  useEffect(() => {
    let cancelled = false;
    getWatchProviders(formatted.movieId)
      .then((d) => { if (!cancelled) setProviders(d); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [formatted.movieId]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let startY = 0;
    const onTouchStart = (e) => { startY = e.touches[0].clientY; };
    const onTouchMove = (e) => {
      if (el.scrollTop === 0 && e.touches[0].clientY > startY) {
        e.preventDefault();
      }
    };
    const onScroll = () => setScrolled(el.scrollTop > 0);
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('scroll', onScroll);
    };
  }, []);

  useLayoutEffect(() => {
    const scrollY = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      window.scrollTo(0, scrollY);
    };
  }, []);

  function handleDragEnd(_, info) {
    const dismissThreshold = (sheetRef.current?.offsetHeight ?? 300) * 0.5;
    if (info.offset.y > dismissThreshold || info.velocity.y > 500) {
      onClose();
    } else {
      animate(dragY, 0, { type: 'spring', damping: 40, stiffness: 400 });
    }
  }

  async function handle(fn) {
    setActionLoading(true);
    try { await fn(); } finally { setActionLoading(false); }
  }

  const year = formatted.releaseDate?.slice(0, 4);
  const runtime = details?.runtime;
  const runtimeStr = runtime ? `${Math.floor(runtime / 60)}h ${runtime % 60}m` : null;
  const director = details?.credits?.crew?.find((c) => c.job === 'Director')?.name;
  const cast = details?.credits?.cast?.slice(0, 7).map((c) => ({ id: c.id, name: c.name })) || [];
  const genres = details?.genres?.map((g) => g.name) || formatted.genres || [];

  const signals = signalMap.get(String(formatted.movieId));
  const wantToWatch = signals?.wantToWatch || [];
  const haveSeen = signals?.haveSeen || [];

  return createPortal(
    <Overlay>
      <motion.div
        style={{ position: 'absolute', inset: 0 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Backdrop style={{ opacity: scrimOpacity }} onClick={onClose} />
      </motion.div>
      <Sheet
        ref={sheetRef}
        drag="y"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0 }}
        dragElastic={{ top: 0, bottom: 0.05 }}
        dragSnapToOrigin
        onDrag={(_, info) => dragY.set(Math.max(0, info.offset.y))}
        onDragEnd={handleDragEnd}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => {
          const isInteractive = e.target.closest('button, a, input, textarea, [role="button"]');
          if (!isInteractive && scrollRef.current?.scrollTop === 0) {
            dragControls.start(e);
          }
        }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 40, stiffness: 400 }}
      >
        <HandleZone onPointerDown={(e) => dragControls.start(e)}>
          <HandlePill />
        </HandleZone>

        <ScrollWrap $scrolled={scrolled}>
        <ScrollContent ref={scrollRef}>
        <PosterRow>
          {formatted.posterPath ? (
            <Poster src={`${IMG_BASE}${formatted.posterPath}`} alt={formatted.title} />
          ) : (
            <NoPoster>{formatted.title}</NoPoster>
          )}
          <PosterMeta>
            <Title>{formatted.title}</Title>
            <MetaRow>
              {year && <span>{year}</span>}
              {runtimeStr && !loading && (
                <>
                  <MetaDot>·</MetaDot>
                  <span>{runtimeStr}</span>
                </>
              )}
              {formatted.voteAverage > 0 && (
                <>
                  <MetaDot>·</MetaDot>
                  <Rating><i className="fa-solid fa-star" style={{ fontSize: 11 }} /> {formatted.voteAverage.toFixed(1)}</Rating>
                </>
              )}
            </MetaRow>
            {!loading && genres.length > 0 && (
              <GenreList>
                {genres.map((g) => (
                  <GenreChip key={g}>{g}</GenreChip>
                ))}
              </GenreList>
            )}
            {loading ? (
              <Skeleton $w="70%" $h="13px" />
            ) : director ? (
              <MetaRow>
                <span style={{ fontSize: 13 }}>Directed by {director}</span>
              </MetaRow>
            ) : null}
          </PosterMeta>
        </PosterRow>

        <Body>
          {(wantToWatch.length > 0 || haveSeen.length > 0) && (
            <FriendSignalsSection>
              {wantToWatch.length > 0 && (
                <SignalRow>
                  <DetailFriendAvatars friends={wantToWatch} />
                  <SignalLabel>
                    {formatFriendNames(wantToWatch, wantToWatch.length === 1 ? 'wants to watch' : 'want to watch')}
                  </SignalLabel>
                </SignalRow>
              )}
              {haveSeen.length > 0 && (
                <SignalRow>
                  <DetailFriendAvatars friends={haveSeen} />
                  <SignalLabel>
                    {formatFriendNames(haveSeen, haveSeen.length === 1 ? 'has seen' : 'have seen')}
                  </SignalLabel>
                </SignalRow>
              )}
            </FriendSignalsSection>
          )}

          {loading ? (
            <>
              <Skeleton $h="13px" />
              <Skeleton $h="13px" $w="85%" />
              <Skeleton $h="13px" $w="60%" />
            </>
          ) : formatted.overview ? (
            <Overview>{formatted.overview}</Overview>
          ) : null}

          {providers?.streaming?.length > 0 && (
            <Section>
              <SectionLabel>Where to Watch</SectionLabel>
              <StreamingList>
                {providers.streaming.map((p) => (
                  <StreamingChip
                    key={p.provider_id}
                    href={providers.link || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {p.logo_path && (
                      <ProviderLogo
                        src={`${PROVIDER_LOGO_BASE}${p.logo_path}`}
                        alt={p.provider_name}
                      />
                    )}
                    {p.provider_name}
                  </StreamingChip>
                ))}
              </StreamingList>
            </Section>
          )}

          {!loading && cast.length > 0 && (
            <Section>
              <SectionLabel>Top Billed Cast</SectionLabel>
              <CastList>
                {cast.map((actor) => (
                  <CastChip
                    key={actor.id}
                    onClick={() => {
                      openActorView(actor, formatted);
                      onClose();
                    }}
                  >
                    {actor.name}
                  </CastChip>
                ))}
              </CastList>
            </Section>
          )}
        </Body>
        </ScrollContent>
        </ScrollWrap>

        <ActionsRow>
          {inSeen ? (
            <ActionBtn
              $color={theme.seen}
              $bg={theme.seenBg}
              disabled={actionLoading}
              onClick={() => handle(() => removeFromSeen(formatted.movieId))}
            >
              <i className="fa-solid fa-check" /> Seen
            </ActionBtn>
          ) : (
            <ActionBtn
              disabled={actionLoading}
              onClick={() => handle(() => addToSeen(formatted))}
            >
              Seen
            </ActionBtn>
          )}
          {inWatchlist ? (
            <ActionBtn
              $color={theme.watchlist}
              $bg={theme.watchlistBg}
              disabled={actionLoading}
              onClick={() => handle(() => removeFromWatchlist(formatted.movieId))}
            >
              <i className="fa-solid fa-check" /> Queue
            </ActionBtn>
          ) : (
            <ActionBtn
              $color={theme.accent}
              $bg="rgba(254,178,0,0.1)"
              disabled={actionLoading || inSeen}
              onClick={() => handle(() => addToWatchlist(formatted))}
            >
              <i className="fa-solid fa-plus" /> Queue
            </ActionBtn>
          )}
        </ActionsRow>
      </Sheet>
    </Overlay>,
    document.body
  );
}
