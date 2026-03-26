import React, { useCallback, useState } from 'react';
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
  padding: calc(${theme.headerHeight} + 32px) 8px 48px;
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

const BackBtn = styled.button`
  background: none;
  border: none;
  color: ${theme.accent};
  cursor: pointer;
  font-size: 20px;
  font-family: ${theme.fontDisplay};
  padding: 24px 8px 8px;
  align-self: flex-start;
  display: flex;
  align-items: center;
  gap: 6px;
  &:hover {
    color: ${theme.accentHover};
  }
`;

const TitleSection = styled.div`
  padding: 0 8px;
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
  padding: 0 8px;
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
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  gap: 8px;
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

  const handleShowDetail = useCallback((movie) => setSelectedMovie(movie), []);
  const handleCloseDetail = useCallback(() => setSelectedMovie(null), []);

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

      <BackBtn onClick={() => navigate('/friends')}>
        <i className="fa-solid fa-arrow-left" style={{ fontSize: 14 }} /> Friends
      </BackBtn>

      <TitleSection>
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
