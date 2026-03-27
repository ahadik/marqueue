import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { theme } from '../theme';
import { getMoviesByActor, formatMovie } from '../api/tmdb';
import PosterCard from './PosterCard';
import MovieDetailModal from './MovieDetailModal';
import { useMovieLists } from '../contexts/MovieListContext';

const Overlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 900;
  background: ${theme.bg};
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const Header = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: calc(${theme.headerHeight} + 16px) 16px 16px;
  @media (min-width: 600px) {
    padding-left: 24px;
    padding-right: 24px;
  }
`;

const BackBtn = styled.button`
  background: none;
  border: none;
  color: ${theme.accent};
  font-size: 20px;
  font-family: ${theme.fontDisplay};
  cursor: pointer;
  padding: 4px 0;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  &:hover { opacity: 0.75; }
`;

const ActorName = styled.h2`
  font-size: 12px;
  font-weight: 500;
  font-family: ${theme.font};
  color: ${theme.textMuted};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 0;
`;

const ScrollArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 8px 8px 48px;
  @media (min-width: 600px) {
    padding-left: 16px;
    padding-right: 16px;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
`;

const Spinner = styled.div`
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-align: center;
  padding: 48px;
  color: ${theme.textMuted};
`;

export default function ActorView({ actor, onBack }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const { isInSeen, isInWatchlist, addToSeen, addToWatchlist, removeFromSeen, removeFromWatchlist } =
    useMovieLists();

  useEffect(() => {
    setLoading(true);
    setMovies([]);
    getMoviesByActor(actor.id)
      .then((results) => {
        setMovies(results.map(formatMovie));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [actor.id]);

  function posterActions(movie) {
    const seen = isInSeen(movie.movieId);
    const queued = isInWatchlist(movie.movieId);
    return [
      seen
        ? { icon: 'fa-solid fa-check', color: theme.seen, bg: theme.seenBg, title: 'Remove from Seen', onClick: () => removeFromSeen(movie.movieId) }
        : { icon: 'fa-solid fa-eye', title: 'Mark as Seen', onClick: () => addToSeen(movie) },
      queued
        ? { icon: 'fa-solid fa-check', color: theme.watchlist, bg: theme.watchlistBg, title: 'Remove from Queue', onClick: () => removeFromWatchlist(movie.movieId) }
        : { icon: 'fa-solid fa-plus', color: theme.accent, title: 'Add to Queue', disabled: seen, onClick: () => addToWatchlist(movie) },
    ];
  }

  return (
    <Overlay
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 40, stiffness: 400 }}
    >
      <Header>
        <BackBtn onClick={onBack}>
          <i className="fa-solid fa-arrow-left" style={{ fontSize: 14 }} /> Back
        </BackBtn>
        <ActorName>{actor.name}</ActorName>
      </Header>

      <ScrollArea>
        {loading ? (
          <Spinner>Loading…</Spinner>
        ) : (
          <Grid>
            {movies.map((movie) => (
              <PosterCard
                key={movie.movieId}
                movie={movie}
                onClick={() => setSelectedMovie(movie)}
                actions={posterActions(movie)}
              />
            ))}
          </Grid>
        )}
      </ScrollArea>

      <AnimatePresence>
        {selectedMovie && (
          <MovieDetailModal
            movie={selectedMovie}
            onClose={() => setSelectedMovie(null)}
          />
        )}
      </AnimatePresence>
    </Overlay>
  );
}
