import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { theme } from '../theme';
import { getMoviesByActor, formatMovie } from '../api/tmdb';
import PosterCard from './PosterCard';
import MovieDetailModal from './MovieDetailModal';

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
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: calc(env(safe-area-inset-top, 0px) + 16px) 16px 16px;
  @media (min-width: 600px) {
    padding-left: 24px;
    padding-right: 24px;
  }
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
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
  font-size: 2.25em;
  font-weight: 400;
  font-family: ${theme.fontDisplay};
  color: ${theme.text};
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
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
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
