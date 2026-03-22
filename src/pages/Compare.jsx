import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { useMovieLists } from '../contexts/MovieListContext';
import { useFriendLists } from '../hooks/useFriendLists';
import { IMG_BASE } from '../api/tmdb';
import EmptyState from '../components/EmptyState';

const Page = styled.div`
  padding: calc(${theme.headerHeight} + 32px) 24px 48px;
  max-width: 1200px;
  margin: 0 auto;
`;

const BackBtn = styled.button`
  background: none;
  border: none;
  color: ${theme.textMuted};
  cursor: pointer;
  font-size: 10px;
  font-family: ${theme.font};
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 0;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 6px;
  &:hover {
    color: ${theme.text};
  }
`;

const PageTitle = styled.h1`
  font-size: 14px;
  font-weight: 700;
  color: ${theme.text};
  letter-spacing: 0.15em;
  text-transform: uppercase;
  margin: 0 0 4px;
`;

const Subtitle = styled.p`
  font-size: 10px;
  color: ${theme.textMuted};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 0 0 40px;
  line-height: 1.8;
`;

const Section = styled.section`
  margin-bottom: 40px;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid ${theme.border};
`;

const SectionTitle = styled.h2`
  font-size: 10px;
  font-weight: 700;
  color: ${theme.textMuted};
  letter-spacing: 0.18em;
  text-transform: uppercase;
  margin: 0;
`;

const SectionCount = styled.span`
  font-size: 10px;
  color: ${theme.textMuted};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  gap: 1px;
  border: 1px solid ${theme.border};
`;

const MovieCard = styled.div`
  background: ${theme.bgCard};
  overflow: hidden;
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

const MovieTitle = styled.div`
  padding: 6px 8px;
  font-size: 9px;
  font-weight: 700;
  color: ${theme.text};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
  border-top: 1px solid ${theme.border};
`;

const Divider = styled.hr`
  border: none;
  border-top: 1px solid ${theme.borderMuted};
  margin: 0 0 40px;
`;

const Spinner = styled.div`
  text-align: center;
  padding: 80px;
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${theme.textMuted};
`;

function CompareCard({ movie }) {
  return (
    <MovieCard>
      {movie.posterPath ? (
        <Poster
          src={`${IMG_BASE}${movie.posterPath}`}
          alt={movie.title}
          loading="lazy"
        />
      ) : (
        <NoPoster>{movie.title}</NoPoster>
      )}
      <MovieTitle>{movie.title}</MovieTitle>
    </MovieCard>
  );
}

function CompareSection({ title, desc, movies }) {
  return (
    <Section>
      <SectionHeader>
        <SectionTitle>{title}</SectionTitle>
        <SectionCount>— {movies.length}</SectionCount>
      </SectionHeader>
      {movies.length === 0 ? (
        <EmptyState icon="—" message={desc} />
      ) : (
        <Grid>
          {movies.map((m) => (
            <CompareCard key={m.movieId} movie={m} />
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
  const { friendProfile, friendSeen, friendWatchlist, loading } =
    useFriendLists(friendId);

  if (loading) return <Spinner>Loading comparison…</Spinner>;

  const mySeenIds = new Set(mySeen.map((m) => m.movieId));
  const myWatchIds = new Set(myWatchlist.map((m) => m.movieId));
  const friendSeenIds = new Set(friendSeen.map((m) => m.movieId));
  const friendWatchIds = new Set(friendWatchlist.map((m) => m.movieId));

  const bothWatchlist = myWatchlist.filter((m) => friendWatchIds.has(m.movieId));
  const bothSeen = mySeen.filter((m) => friendSeenIds.has(m.movieId));
  const theySeenYouHavent = friendSeen.filter((m) => !mySeenIds.has(m.movieId));
  const youSeenTheyHavent = mySeen.filter((m) => !friendSeenIds.has(m.movieId));

  const friendName = friendProfile?.displayName || 'Friend';

  return (
    <Page>
      <BackBtn onClick={() => navigate('/friends')}>← Friends</BackBtn>

      <PageTitle>You & {friendName}</PageTitle>
      <Subtitle>
        Where your tastes overlap.
      </Subtitle>

      <CompareSection
        title="Both Want to Watch"
        desc="Nothing on both queues yet."
        movies={bothWatchlist}
      />

      <Divider />

      <CompareSection
        title="Both Have Seen"
        desc="No films seen by both yet."
        movies={bothSeen}
      />

      <Divider />

      <CompareSection
        title={`${friendName} Has Seen`}
        desc={`Nothing ${friendName} has seen that you haven't.`}
        movies={theySeenYouHavent}
      />

      <Divider />

      <CompareSection
        title={`You've Seen`}
        desc={`Nothing you've seen that ${friendName} hasn't.`}
        movies={youSeenTheyHavent}
      />
    </Page>
  );
}
