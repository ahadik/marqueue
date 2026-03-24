import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { AnimatePresence } from 'framer-motion';
import { theme } from '../theme';
import { searchMovies, getPopularMovies, getGenresWithPosters, getStudiosWithLogos, IMG_BASE, LOGO_BASE } from '../api/tmdb';
import MovieGrid from '../components/MovieGrid';
import EmptyState from '../components/EmptyState';
import MovieDetailModal from '../components/MovieDetailModal';
import { useAuth } from '../contexts/AuthContext';
import { useFriendsWatchlists } from '../hooks/useFriendsWatchlists';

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
  padding: 16px 8px 8px;
`;

const SearchBar = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  background: rgba(255,242,212,0.07);
  border-radius: ${theme.radius};
`;

const SearchIcon = styled.div`
  color: ${theme.accent};
  pointer-events: none;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  position: relative;
  top: 1px;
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

const GenreScroll = styled.div`
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 0 8px 4px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;

const GenreTile = styled.button`
  flex-shrink: 0;
  width: 100px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
`;

const GenrePoster = styled.div`
  width: 100px;
  height: 140px;
  border-radius: ${theme.radius};
  overflow: hidden;
  background: ${theme.bgCard};
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const GenreLabel = styled.span`
  font-size: 11px;
  font-family: ${theme.font};
  color: ${theme.textMuted};
  text-align: center;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100px;
`;

const StudioScroll = styled.div`
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 0 8px 4px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;

const StudioTile = styled.button`
  flex-shrink: 0;
  width: 120px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
`;

const StudioLogo = styled.div`
  width: 120px;
  height: 64px;
  border-radius: ${theme.radius};
  background: ${props => props.$bgColor || theme.bgCard};
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: background 0.3s ease;
  img {
    max-width: 60%;
    max-height: 60%;
    object-fit: contain;
    display: block;
    filter: ${props => props.$monoFilter ? 'brightness(0) invert(1)' : 'none'};
  }
`;

const StudioLogoText = styled.span`
  font-size: 11px;
  font-family: ${theme.font};
  color: ${theme.accent};
  text-transform: uppercase;
  letter-spacing: 0.06em;
  text-align: center;
  padding: 0 8px;
  line-height: 1.2;
`;

const StudioLabel = styled.span`
  font-size: 11px;
  font-family: ${theme.font};
  color: ${theme.textMuted};
  text-align: center;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 120px;
`;

const FriendsScroll = styled.div`
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 0 8px 4px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;

const FriendMovieTile = styled.button`
  flex-shrink: 0;
  width: 100px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
`;

const FriendMoviePoster = styled.div`
  position: relative;
  width: 100px;
  height: 140px;
  border-radius: ${theme.radius};
  overflow: hidden;
  background: ${theme.bgCard};
  img.poster {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const FriendAvatarStack = styled.div`
  position: absolute;
  bottom: 6px;
  right: 6px;
  display: flex;
  flex-direction: row;
`;

const FriendAvatar = styled.img`
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1.5px solid ${theme.bgCard};
  object-fit: cover;
  display: block;
  flex-shrink: 0;
  &:not(:first-child) {
    margin-left: -6px;
  }
`;

const FriendAvatarFallback = styled.div`
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1.5px solid ${theme.bgCard};
  background: ${theme.accent};
  color: ${theme.bg};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 8px;
  font-family: ${theme.font};
  flex-shrink: 0;
  &:not(:first-child) {
    margin-left: -6px;
  }
`;

const FriendMovieLabel = styled.span`
  font-size: 11px;
  font-family: ${theme.font};
  color: ${theme.textMuted};
  text-align: center;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100px;
`;

const STUDIO_COLORS = {
  2:      '#0a3278', // Disney — royal blue
  3:      '#0a2d7a', // Pixar — deep indigo-blue
  4:      '#0f3a5c', // Paramount — steel blue
  12:     '#6b0e1e', // New Line — deep crimson
  14:     '#2a1b5c', // Miramax — deep indigo
  25:     '#7a2008', // 20th Century — dark rust
  33:     '#0a2b6e', // Universal — dark navy
  34:     '#1a3a5a', // Columbia — slate blue
  174:    '#0f2d6e', // Warner Bros. — dark blue
  420:    '#4a0e14', // Marvel Studios — dark maroon
  1632:   '#4a1060', // Lionsgate — dark purple
  2739:   '#004d56', // IFC Films — dark teal
  3287:   '#0f0f3a', // Blumhouse — near-black navy
  10146:  '#1e3d10', // Focus Features — dark forest green
  10342:  '#2a3d58', // Studio Ghibli — dusty blue
  41077:  '#2e2420', // A24 — warm dark brown
  108222: '#5a0f2e', // Annapurna — dark burgundy
};

// Dark neutral bg for full-color logos so they render naturally
const COLORED_LOGO_BG = '#1a1a1a';

function analyzeLogoColor(imageUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 40;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        canvas.getContext('2d').drawImage(img, 0, 0, size, size);
        const data = canvas.getContext('2d').getImageData(0, 0, size, size).data;
        let coloredCount = 0, total = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 20) continue;
          const max = Math.max(data[i], data[i + 1], data[i + 2]);
          const min = Math.min(data[i], data[i + 1], data[i + 2]);
          if (max - min > 30) coloredCount++;
          total++;
        }
        resolve(total > 0 && (coloredCount / total) > 0.1);
      } catch {
        resolve(false);
      }
    };
    img.onerror = () => resolve(false);
    img.src = imageUrl;
  });
}

let debounceTimer;

function toTmdbShape(stored) {
  return {
    id: stored.movieId,
    title: stored.title,
    poster_path: stored.posterPath,
    overview: stored.overview || '',
    release_date: stored.releaseDate || '',
    vote_average: stored.voteAverage || 0,
    genres: (stored.genres || []).map((name) => ({ name })),
  };
}

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [popular, setPopular] = useState([]);
  const [genres, setGenres] = useState([]);
  const [studios, setStudios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [popularLoading, setPopularLoading] = useState(true);
  const [selectedFriendMovie, setSelectedFriendMovie] = useState(null);
  const { moviesWithFriends } = useFriendsWatchlists(user?.uid);

  useEffect(() => {
    getPopularMovies()
      .then(setPopular)
      .finally(() => setPopularLoading(false));
    getGenresWithPosters().then(setGenres);
    getStudiosWithLogos().then(async (list) => {
      setStudios(list.map(s => ({ ...s, bgColor: STUDIO_COLORS[s.id] || '#1c2a3a', isColored: false })));
      const colorResults = await Promise.all(
        list.map(s => s.logoPath ? analyzeLogoColor(`${LOGO_BASE}${s.logoPath}`) : Promise.resolve(false))
      );
      setStudios(list.map((s, i) => ({
        ...s,
        isColored: colorResults[i],
        bgColor: STUDIO_COLORS[s.id] || (colorResults[i] ? COLORED_LOGO_BG : '#1c2a3a'),
      })));
    });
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
      <AnimatePresence>
        {selectedFriendMovie && (
          <MovieDetailModal
            movie={selectedFriendMovie}
            onClose={() => setSelectedFriendMovie(null)}
          />
        )}
      </AnimatePresence>
      <SearchWrapper>
        <SearchBar>
          <SearchIcon><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></SearchIcon>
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

      {showSearch ? (
        <>
          <SectionHeader>
            <SectionTitle>
              {loading ? 'Searching…' : `Results — ${results.length}`}
            </SectionTitle>
          </SectionHeader>
        </>
      ) : null}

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
          {genres.length > 0 && (
            <>
              <SectionHeader>
                <SectionTitle>Explore by Genre</SectionTitle>
              </SectionHeader>
              <GenreScroll>
                {genres.map((g) => (
                  <GenreTile key={g.id} onClick={() => navigate(`/genre/${g.id}`)}>
                    <GenrePoster>
                      {g.posterPath && (
                        <img
                          src={`${IMG_BASE}${g.posterPath}`}
                          alt={g.representativeTitle || g.name}
                          loading="lazy"
                        />
                      )}
                    </GenrePoster>
                    <GenreLabel>{g.name}</GenreLabel>
                  </GenreTile>
                ))}
              </GenreScroll>
            </>
          )}

          <SectionHeader>
            <SectionTitle>Popular Now</SectionTitle>
          </SectionHeader>
          {popularLoading ? (
            <Spinner>Loading…</Spinner>
          ) : (
            <MovieGrid movies={popular.slice(0, 3)} />
          )}

          {studios.length > 0 && (
            <>
              <SectionHeader>
                <SectionTitle>Browse by Studio</SectionTitle>
              </SectionHeader>
              <StudioScroll>
                {studios.map((s) => (
                  <StudioTile key={s.id} onClick={() => navigate(`/studio/${s.id}`)}>
                    <StudioLogo $bgColor={s.bgColor} $monoFilter={!s.isColored}>
                      {s.logoPath
                        ? <img src={`${LOGO_BASE}${s.logoPath}`} alt={s.name} loading="lazy" />
                        : <StudioLogoText>{s.name}</StudioLogoText>
                      }
                    </StudioLogo>
                    <StudioLabel>{s.name}</StudioLabel>
                  </StudioTile>
                ))}
              </StudioScroll>
            </>
          )}

          {!popularLoading && popular.length > 3 && (
            <MovieGrid movies={popular.slice(3, 6)} />
          )}

          {moviesWithFriends.length > 0 && (
            <>
              <SectionHeader>
                <SectionTitle>Friends' Watchlists</SectionTitle>
              </SectionHeader>
              <FriendsScroll>
                {moviesWithFriends.map(({ movie, friends: movieFriends }) => (
                  <FriendMovieTile
                    key={movie.movieId}
                    onClick={() => setSelectedFriendMovie(toTmdbShape(movie))}
                  >
                    <FriendMoviePoster>
                      {movie.posterPath && (
                        <img
                          className="poster"
                          src={`${IMG_BASE}${movie.posterPath}`}
                          alt={movie.title}
                          loading="lazy"
                        />
                      )}
                      <FriendAvatarStack>
                        {movieFriends.map((friend) =>
                          friend.photoURL ? (
                            <FriendAvatar
                              key={friend.uid}
                              src={friend.photoURL}
                              alt={friend.displayName || ''}
                              title={friend.displayName || ''}
                            />
                          ) : (
                            <FriendAvatarFallback
                              key={friend.uid}
                              title={friend.displayName || ''}
                            >
                              {(friend.displayName || '?')[0].toUpperCase()}
                            </FriendAvatarFallback>
                          )
                        )}
                      </FriendAvatarStack>
                    </FriendMoviePoster>
                    <FriendMovieLabel>{movie.title}</FriendMovieLabel>
                  </FriendMovieTile>
                ))}
              </FriendsScroll>
            </>
          )}

          {!popularLoading && popular.length > 6 && (
            <MovieGrid movies={popular.slice(6)} />
          )}
        </>
      )}
    </Page>
  );
}
