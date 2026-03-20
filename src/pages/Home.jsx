import React, { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { theme } from '../theme';
import { searchMovies, getPopularMovies } from '../api/tmdb';
import MovieGrid from '../components/MovieGrid';
import EmptyState from '../components/EmptyState';

const Page = styled.div`
  padding: calc(${theme.headerHeight} + 32px) 24px 48px;
  max-width: 1200px;
  margin: 0 auto;
`;

const SearchBar = styled.div`
  position: relative;
  margin-bottom: 40px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 16px 20px 16px 52px;
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  color: ${theme.text};
  font-size: 16px;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.15s;
  &::placeholder {
    color: ${theme.textMuted};
  }
  &:focus {
    border-color: ${theme.accent};
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 18px;
  top: 50%;
  transform: translateY(-50%);
  color: ${theme.textMuted};
  font-size: 18px;
  pointer-events: none;
`;

const SectionTitle = styled.h2`
  font-size: 18px;
  font-weight: 700;
  color: ${theme.text};
  margin: 0 0 20px;
`;

const Spinner = styled.div`
  text-align: center;
  padding: 48px;
  color: ${theme.textMuted};
`;

let debounceTimer;

export default function Home() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(false);
  const [popularLoading, setPopularLoading] = useState(true);

  useEffect(() => {
    getPopularMovies()
      .then(setPopular)
      .finally(() => setPopularLoading(false));
  }, []);

  const handleSearch = useCallback((value) => {
    clearTimeout(debounceTimer);
    setQuery(value);

    if (!value.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceTimer = setTimeout(async () => {
      try {
        const res = await searchMovies(value);
        setResults(res);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);
  }, []);

  const showSearch = query.trim().length > 0;

  return (
    <Page>
      <SearchBar>
        <SearchIcon>🔍</SearchIcon>
        <SearchInput
          type="text"
          placeholder="Search for a movie…"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          autoFocus
        />
      </SearchBar>

      {showSearch ? (
        <>
          <SectionTitle>
            {loading
              ? 'Searching…'
              : `Results for "${query}" (${results.length})`}
          </SectionTitle>
          {loading ? (
            <Spinner>Searching…</Spinner>
          ) : results.length > 0 ? (
            <MovieGrid movies={results} />
          ) : (
            <EmptyState icon="🔎" message="No movies found. Try a different search." />
          )}
        </>
      ) : (
        <>
          <SectionTitle>Popular Right Now</SectionTitle>
          {popularLoading ? (
            <Spinner>Loading…</Spinner>
          ) : (
            <MovieGrid movies={popular} />
          )}
        </>
      )}
    </Page>
  );
}
