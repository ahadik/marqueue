import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { useMovieLists } from '../contexts/MovieListContext';
import { useFriendLists } from '../hooks/useFriendLists';
import { IMG_BASE } from '../api/tmdb';
import EmptyState from '../components/EmptyState';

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

const MovieCard = styled.div`
  background: ${theme.bgCard};
  overflow: hidden;
  border-radius: ${theme.radius};
  display: flex;
  flex-direction: column;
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
  border-radius: ${theme.radius} ${theme.radius} 0 0;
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
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  padding: 12px;
  text-align: center;
  box-sizing: border-box;
`;

const CardInfo = styled.div`
  padding: 10px 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const MovieTitle = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 13px;
  font-weight: 400;
  color: ${theme.text};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.3;
  margin-bottom: 10px;
`;

const ButtonRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: auto;
`;

const CardBtn = styled.button`
  width: 100%;
  background: ${(p) => p.$bg || 'rgba(255,242,212,0.1)'};
  color: ${(p) => p.$color || theme.text};
  border: none;
  border-radius: ${theme.radiusSm};
  padding: 8px;
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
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
  &:hover {
    opacity: 0.7;
  }
  &:disabled {
    opacity: 0.35;
    cursor: default;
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

function CompareCard({ movie }) {
  const { isInSeen, isInWatchlist, addToSeen, addToWatchlist, removeFromSeen, removeFromWatchlist } = useMovieLists();
  const inSeen = isInSeen(movie.movieId);
  const inWatchlist = isInWatchlist(movie.movieId);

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
      <CardInfo>
        <MovieTitle>{movie.title}</MovieTitle>
        <ButtonRow>
          {inSeen ? (
            <CardBtn $color={theme.seen} $bg={theme.seenBg} onClick={() => removeFromSeen(movie.movieId)}>
              <i className="fa-solid fa-check" /> Seen
            </CardBtn>
          ) : (
            <CardBtn onClick={() => addToSeen(movie)}>
              Seen
            </CardBtn>
          )}
          {inWatchlist ? (
            <CardBtn $color={theme.watchlist} $bg={theme.watchlistBg} onClick={() => removeFromWatchlist(movie.movieId)}>
              <i className="fa-solid fa-check" /> Queue
            </CardBtn>
          ) : (
            <CardBtn $color={theme.accent} $bg={'rgba(254,178,0,0.1)'} disabled={inSeen} onClick={() => addToWatchlist(movie)}>
              <i className="fa-solid fa-plus" /> Queue
            </CardBtn>
          )}
        </ButtonRow>
      </CardInfo>
    </MovieCard>
  );
}

function CompareSection({ title, desc, movies }) {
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


  const friendName = friendProfile?.displayName || 'Friend';

  return (
    <Page>
      <BackBtn onClick={() => navigate('/friends')}><i className="fa-solid fa-arrow-left" style={{ fontSize: 14 }} /> Friends</BackBtn>

      <TitleSection>
        <PageTitle>You & {friendName}</PageTitle>
        <Subtitle>
          Where your tastes overlap.
        </Subtitle>
      </TitleSection>

      <CompareSection
        title="Both Want to Watch"
        desc="Nothing on both queues yet."
        movies={bothWatchlist}
      />

      <CompareSection
        title={`${friendName} Wants to Watch`}
        desc={`${friendName} hasn't added anything to their queue yet.`}
        movies={friendWatchlist}
      />

      <CompareSection
        title="Both Have Seen"
        desc="No films seen by both yet."
        movies={bothSeen}
      />

      <CompareSection
        title={`${friendName} Has Seen`}
        desc={`Nothing ${friendName} has seen that you haven't.`}
        movies={theySeenYouHavent}
      />

    </Page>
  );
}
