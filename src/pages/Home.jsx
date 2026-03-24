import React, { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { theme } from '../theme';
import { searchMovies, getPopularMovies } from '../api/tmdb';
import MovieGrid from '../components/MovieGrid';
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

const SearchWrapper = styled.div`
  padding: 16px 8px;
`;

const SearchBar = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
`;

const SearchIcon = styled.div`
  color: ${theme.accent};
  font-size: 12px;
  pointer-events: none;
  flex-shrink: 0;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0;
  background: transparent;
  border: none;
  color: ${theme.text};
  font-size: 16px;
  font-family: ${theme.font};
  outline: none;
  &::placeholder {
    color: ${theme.text};
    opacity: 0.5;
    font-size: 14px;
    font-family: ${theme.font};
  }
`;

const ClearBtn = styled.button`
  background: none;
  border: none;
  color: ${theme.textMuted};
  font-size: 16px;
  cursor: pointer;
  padding: 0 4px;
  flex-shrink: 0;
  line-height: 1;
  &:hover {
    color: ${theme.text};
  }
`;

const SectionHeader = styled.div`
  padding: 0 8px;
`;

const SectionTitle = styled.h2`
  font-size: 12px;
  font-weight: 500;
  font-family: ${theme.font};
  color: ${theme.textMuted};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 0;
  padding: 8px 0;
  border-bottom: 1px solid ${theme.border};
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
      <SearchWrapper>
        <SearchBar>
          <SearchIcon>↳</SearchIcon>
          <SearchInput
            type="text"
            placeholder="Search for a film"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {query && (
            <ClearBtn onClick={() => handleSearch('')}>✕</ClearBtn>
          )}
        </SearchBar>
      </SearchWrapper>

      <SectionHeader>
        <SectionTitle>
          {showSearch
            ? loading
              ? 'Searching…'
              : `Results — ${results.length}`
            : 'Popular Now'}
        </SectionTitle>
      </SectionHeader>

      {showSearch ? (
        <>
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
