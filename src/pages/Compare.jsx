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
  font-size: 14px;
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
  font-size: 22px;
  font-weight: 800;
  color: ${theme.text};
  margin: 0 0 8px;
`;

const Subtitle = styled.p`
  font-size: 14px;
  color: ${theme.textMuted};
  margin: 0 0 40px;
`;

const Section = styled.section`
  margin-bottom: 48px;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
`;

const SectionIcon = styled.span`
  font-size: 24px;
`;

const SectionTitle = styled.h2`
  font-size: 16px;
  font-weight: 700;
  color: ${theme.text};
  margin: 0;
`;

const SectionDesc = styled.p`
  font-size: 13px;
  color: ${theme.textMuted};
  margin: 2px 0 0;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 14px;
`;

const MovieCard = styled.div`
  background: ${theme.bgCard};
  border-radius: ${theme.radius};
  overflow: hidden;
  border: 1px solid ${theme.border};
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
  font-size: 12px;
  padding: 12px;
  text-align: center;
  box-sizing: border-box;
`;

const MovieTitle = styled.div`
  padding: 8px 10px;
  font-size: 12px;
  font-weight: 600;
  color: ${theme.text};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Divider = styled.hr`
  border: none;
  border-top: 1px solid ${theme.border};
  margin: 0 0 48px;
`;

const Spinner = styled.div`
  text-align: center;
  padding: 80px;
  color: ${theme.textMuted};
  font-size: 15px;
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

function CompareSection({ icon, title, desc, movies }) {
  return (
    <Section>
      <SectionHeader>
        <SectionIcon>{icon}</SectionIcon>
        <div>
          <SectionTitle>
            {title}{' '}
            <span style={{ color: theme.textMuted, fontWeight: 400 }}>
              ({movies.length})
            </span>
          </SectionTitle>
          <SectionDesc>{desc}</SectionDesc>
        </div>
      </SectionHeader>
      {movies.length === 0 ? (
        <EmptyState icon="—" message="Nothing here yet." />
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

  // Set operations using movieId
  const mySeenIds = new Set(mySeen.map((m) => m.movieId));
  const myWatchIds = new Set(myWatchlist.map((m) => m.movieId));
  const friendSeenIds = new Set(friendSeen.map((m) => m.movieId));
  const friendWatchIds = new Set(friendWatchlist.map((m) => m.movieId));

  // Both want to watch — great for picking together!
  const bothWatchlist = myWatchlist.filter((m) => friendWatchIds.has(m.movieId));

  // Both have seen — common ground
  const bothSeen = mySeen.filter((m) => friendSeenIds.has(m.movieId));

  // Friend has seen, you haven't — their recommendations
  const theySeenYouHavent = friendSeen.filter((m) => !mySeenIds.has(m.movieId));

  // You've seen, they haven't — your recommendations
  const youSeenTheyHavent = mySeen.filter((m) => !friendSeenIds.has(m.movieId));

  const friendName = friendProfile?.displayName || 'Friend';

  return (
    <Page>
      <BackBtn onClick={() => navigate('/friends')}>← Back to Friends</BackBtn>

      <PageTitle>You & {friendName}</PageTitle>
      <Subtitle>
        See where your tastes align and find your next movie to watch together.
      </Subtitle>

      <CompareSection
        icon="🍿"
        title="Both Want to Watch"
        desc="Movies on both your watchlists — perfect for watching together!"
        movies={bothWatchlist}
      />

      <Divider />

      <CompareSection
        icon="🤝"
        title="Both Have Seen"
        desc="Movies you've both watched — great conversation starters."
        movies={bothSeen}
      />

      <Divider />

      <CompareSection
        icon="👀"
        title={`${friendName} Has Seen (You Haven't)`}
        desc={`Movies ${friendName} can recommend to you.`}
        movies={theySeenYouHavent}
      />

      <Divider />

      <CompareSection
        icon="🎬"
        title={`You've Seen (${friendName} Hasn't)`}
        desc={`Movies you can recommend to ${friendName}.`}
        movies={youSeenTheyHavent}
      />
    </Page>
  );
}
