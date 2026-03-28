import React, { useEffect, useRef, useState } from 'react';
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

const StickyBar = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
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
  font-size: 14px;
  font-family: ${theme.font};
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  &:hover { opacity: 0.75; }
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
  text-align: center;
  padding: 0 16px 16px;
  @media (min-width: 600px) {
    padding-left: 24px;
    padding-right: 24px;
  }
`;

const TitleRule = styled.hr`
  width: 1.75rem;
  height: 0.15rem;
  border: none;
  background: ${theme.accent};
  border-radius: 0;
  margin: 0.5rem auto;
`;

const ActorName = styled.h2`
  font-size: 24px;
  font-weight: 400;
  font-family: ${theme.fontDisplay};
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

const ScrollArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0 8px 48px;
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
  const [showStickyName, setShowStickyName] = useState(false);
  const titleRef = useRef(null);
  const scrollRef = useRef(null);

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

  useEffect(() => {
    if (!titleRef.current || !scrollRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyName(!entry.isIntersecting),
      { root: scrollRef.current, threshold: 0 }
    );
    observer.observe(titleRef.current);
    return () => observer.disconnect();
  }, [loading]);

  return (
    <Overlay
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 40, stiffness: 400 }}
    >
      <StickyBar>
        <BackBtn onClick={onBack}>
          <i className="fa-solid fa-arrow-left" style={{ fontSize: 14 }} /> Back
        </BackBtn>
        <StickyName $visible={showStickyName}>{actor.name}</StickyName>
      </StickyBar>

      <ScrollArea ref={scrollRef}>
        <TitleSection ref={titleRef}>
          <TitleRule />
          <ActorName>{actor.name}</ActorName>
          <Subtitle>Filmography</Subtitle>
        </TitleSection>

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
