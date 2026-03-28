import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { theme } from '../theme';
import { useMovieLists } from '../contexts/MovieListContext';
import { useFriendLists } from '../hooks/useFriendLists';
import EmptyState from '../components/EmptyState';
import MovieDetailModal from '../components/MovieDetailModal';
import PosterCard from '../components/PosterCard';

const Page = styled.div`
  padding: calc(${theme.headerHeight} + 16px) 8px 48px;
  max-width: 1200px;
  @media (min-width: 600px) {
    padding-left: 16px;
    padding-right: 16px;
  }
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const StickyBar = styled.div`
  background: ${theme.bg};
  position: sticky;
  top: calc(var(--header-nav-height, 44px) + env(safe-area-inset-top) - 1px);
  @media (min-width: 600px) {
    top: calc(var(--header-nav-height, 44px) + env(safe-area-inset-top) + 16px - 1px);
  }
  z-index: 90;
  margin: 0 -8px;
  @media (min-width: 600px) {
    margin: 0 -16px;
  }
  display: flex;
  align-items: center;
  padding: 12px 16px;
  @media (min-width: 600px) {
    padding-left: 24px;
    padding-right: 24px;
  }
`;

const BackBtn = styled.button`
  background: none;
  border: none;
  color: ${theme.accent};
  cursor: pointer;
  font-size: 14px;
  font-family: ${theme.font};
  padding: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  &:hover {
    color: ${theme.accentHover};
  }
`;

const StickyName = styled.div`
  flex: 1;
  text-align: center;
  font-family: ${theme.fontDisplay};
  font-size: 16px;
  color: ${theme.text};
  opacity: ${(p) => (p.$visible ? 1 : 0)};
  transform: translateY(${(p) => (p.$visible ? '0' : '4px')});
  transition: opacity 0.2s, transform 0.2s;
  margin-right: 60px;
`;

const TitleSection = styled.div`
  padding: 0;
  text-align: center;
`;

const TitleRule = styled.hr`
  width: 1.75rem;
  height: 0.15rem;
  border: none;
  background: ${theme.accent};
  border-radius: 0;
  margin: 0.5rem auto;
`;

const PageTitle = styled.h1`
  font-family: ${theme.fontDisplay};
  font-size: 24px;
  font-weight: 400;
  color: ${theme.text};
  margin: 0 0 4px;
`;

const Subtitle = styled.p`
  font-size: 14px;
  font-family: ${theme.font};
  color: ${theme.textDimmed};
  margin: 0;
  line-height: 1.6;
`;

const Section = styled.section`
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 0 8px;
  margin-top: 8px;
`;

const SectionTitle = styled.h2`
  font-size: 12px;
  font-weight: 500;
  font-family: ${theme.font};
  color: ${theme.textMuted};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 0;
  padding-bottom: 0;
`;

const SectionDash = styled.span`
  font-size: 12px;
  font-family: ${theme.font};
  color: ${theme.textDimmed};
`;

const SectionCount = styled.span`
  font-size: 12px;
  font-family: ${theme.font};
  color: ${theme.textDimmed};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  @media (min-width: 600px) {
    grid-template-columns: repeat(4, 1fr);
  }
  @media (min-width: 900px) {
    grid-template-columns: repeat(6, 1fr);
  }
`;

const Spinner = styled.div`
  text-align: center;
  padding: 80px;
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${theme.textMuted};
`;

function CompareCard({ movie, onShowDetail }) {
  return <PosterCard movie={movie} onClick={() => onShowDetail(movie)} />;
}

function CompareSection({ title, desc, movies, onShowDetail }) {
  return (
    <Section>
      <SectionHeader>
        <SectionTitle>{title}</SectionTitle>
        <SectionDash>—</SectionDash>
        <SectionCount>{movies.length}</SectionCount>
      </SectionHeader>
      {movies.length === 0 ? (
        <EmptyState icon="—" message={desc} />
      ) : (
        <Grid>
          {movies.map((m) => (
            <CompareCard key={m.movieId} movie={m} onShowDetail={onShowDetail} />
          ))}
        </Grid>
      )}
    </Section>
  );
}

export default function Compare() {
  const { friendId } = useParams();
  const navigate = useNavigate();
  const { seen: mySeen, watchlist: myWatchlist } = useMovieLists();
  const { friendProfile, friendSeen, friendWatchlist, loading } = useFriendLists(friendId);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [showStickyName, setShowStickyName] = useState(false);
  const titleRef = useRef(null);

  const handleShowDetail = useCallback((movie) => setSelectedMovie(movie), []);
  const handleCloseDetail = useCallback(() => setSelectedMovie(null), []);

  useEffect(() => {
    if (!titleRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyName(!entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(titleRef.current);
    return () => observer.disconnect();
  }, [loading]);

  if (loading) return <Spinner>Loading comparison…</Spinner>;

  const mySeenIds = new Set(mySeen.map((m) => m.movieId));
  const myWatchIds = new Set(myWatchlist.map((m) => m.movieId));
  const friendSeenIds = new Set(friendSeen.map((m) => m.movieId));
  const friendWatchIds = new Set(friendWatchlist.map((m) => m.movieId));

  const bothWatchlist = myWatchlist.filter((m) => friendWatchIds.has(m.movieId));
  const bothSeen = mySeen.filter((m) => friendSeenIds.has(m.movieId));
  const theySeenYouHavent = friendSeen.filter((m) => !mySeenIds.has(m.movieId));

  const friendName = friendProfile?.displayName || 'Friend';

  return (
    <Page>
      <AnimatePresence>
        {selectedMovie && (
          <MovieDetailModal movie={selectedMovie} onClose={handleCloseDetail} />
        )}
      </AnimatePresence>

      <StickyBar>
        <BackBtn onClick={() => navigate('/friends')}>
          <i className="fa-solid fa-arrow-left" style={{ fontSize: 14 }} /> Friends
        </BackBtn>
        <StickyName $visible={showStickyName}>{friendName}</StickyName>
      </StickyBar>

      <TitleSection ref={titleRef}>
        <TitleRule />
        <PageTitle>You & {friendName}</PageTitle>
        <Subtitle>Where your tastes overlap.</Subtitle>
      </TitleSection>

      <CompareSection
        title="Both Want to Watch"
        desc="Nothing on both queues yet."
        movies={bothWatchlist}
        onShowDetail={handleShowDetail}
      />
      <CompareSection
        title={`${friendName} Wants to Watch`}
        desc={`${friendName} hasn't added anything to their queue yet.`}
        movies={friendWatchlist}
        onShowDetail={handleShowDetail}
      />
      <CompareSection
        title="Both Have Seen"
        desc="No films seen by both yet."
        movies={bothSeen}
        onShowDetail={handleShowDetail}
      />
      <CompareSection
        title={`${friendName} Has Seen`}
        desc={`Nothing ${friendName} has seen that you haven't.`}
        movies={theySeenYouHavent}
        onShowDetail={handleShowDetail}
      />
    </Page>
  );
}
