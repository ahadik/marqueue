import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { getMoviesByGenre, getGenres } from '../api/tmdb';
import MovieGrid from '../components/MovieGrid';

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
  font-size: 20px;
  font-family: ${theme.fontDisplay};
  cursor: pointer;
  padding: 24px 8px 8px;
  align-self: flex-start;
  &:hover {
    color: ${theme.accentHover};
  }
`;

const SectionHeader = styled.div`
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

const Spinner = styled.div`
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-align: center;
  padding: 48px;
  color: ${theme.textMuted};
`;

export default function Genre() {
  const { genreId } = useParams();
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [genreName, setGenreName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [results, genres] = await Promise.all([
        getMoviesByGenre(genreId),
        getGenres(),
      ]);
      const genre = genres.find((g) => String(g.id) === String(genreId));
      setGenreName(genre?.name || 'Genre');
      setMovies(results);
      setLoading(false);
    }
    load();
  }, [genreId]);

  return (
    <Page>
      <BackBtn onClick={() => navigate('/')}><i className="fa-solid fa-arrow-left" style={{ fontSize: 14 }} /> Back</BackBtn>
      <SectionHeader>
        <SectionTitle>{genreName}</SectionTitle>
      </SectionHeader>
      {loading ? (
        <Spinner>Loading…</Spinner>
      ) : (
        <MovieGrid movies={movies} />
      )}
    </Page>
  );
}
