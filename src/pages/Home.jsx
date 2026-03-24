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
  margin-bottom: 32px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 14px 20px 14px 48px;
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  color: ${theme.text};
  font-size: 16px;
  font-family: ${theme.font};
  outline: none;
  box-sizing: border-box;
  transition: background 0.1s, border-color 0.1s;
  &::placeholder {
    color: ${theme.textMuted};
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  &:focus {
    background: ${theme.bg};
    border-color: ${theme.textMuted};
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: ${theme.textMuted};
  font-size: 14px;
  pointer-events: none;
`;

const SectionTitle = styled.h2`
  font-size: 10px;
  font-weight: 700;
  color: ${theme.textMuted};
  letter-spacing: 0.18em;
  text-transform: uppercase;
  margin: 0 0 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid ${theme.border};
`;

const Spinner = styled.div`
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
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
        <SearchIcon>↳</SearchIcon>
        <SearchInput
          type="text"
          placeholder="Search for a film…"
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
              : `Results — ${results.length}`}
          </SectionTitle>
          {loading ? (
            <Spinner>Searching…</Spinner>
          ) : results.length > 0 ? (
            <MovieGrid movies={results} />
          ) : (
            <EmptyState icon="—" message="No results. Try a different search." />
          )}
        </>
      ) : (
        <>
          <SectionTitle>Popular Now</SectionTitle>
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
