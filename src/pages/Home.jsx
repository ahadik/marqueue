import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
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
  padding: 16px 0 8px;
  @media (min-width: 600px) {
    padding-top: 32px;
  }
`;

const SearchBar = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  background: ${theme.bgCard};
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
  padding-bottom: 0;
`;

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

const SkeletonBase = styled.div`
  background: linear-gradient(
    90deg,
    ${theme.bgCard} 0%,
    rgba(255,242,212,0.06) 50%,
    ${theme.bgCard} 100%
  );
  background-size: 200% 100%;
  animation: ${shimmer} 1.8s ease-in-out infinite;
  border-radius: ${theme.radius};
`;

const SkeletonCard = styled.div`
  background: ${theme.bgCard};
  display: flex;
  flex-direction: row;
  border-radius: ${theme.radiusCard};
  padding: 8px;
  gap: 8px;
  align-items: flex-start;
  height: 265px;
  overflow: hidden;
`;

const SkeletonPoster = styled(SkeletonBase)`
  width: 166px;
  height: 249px;
  flex-shrink: 0;
`;

const SkeletonInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-self: stretch;
  padding: 8px;
`;

const SkeletonInfoTop = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SkeletonLine = styled(SkeletonBase)`
  height: ${p => p.$h || 16}px;
  width: ${p => p.$w || '100%'};
  border-radius: 6px;
`;

const SkeletonActionsRow = styled.div`
  display: flex;
  gap: 8px;
`;

const SkeletonGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const SkeletonGenreTileBox = styled(SkeletonBase)`
  flex-shrink: 0;
  width: 108px;
  height: 151px;
`;

const SkeletonStudioTileBox = styled(SkeletonBase)`
  flex-shrink: 0;
  width: 164px;
  height: 80px;
`;

const SkeletonFriendTileBox = styled(SkeletonBase)`
  flex-shrink: 0;
  width: 108px;
  height: 151px;
`;

function SkeletonMovieCards({ count = 3 }) {
  return (
    <SkeletonGrid>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i}>
          <SkeletonPoster />
          <SkeletonInfo>
            <SkeletonInfoTop>
              <SkeletonLine $h={28} $w="85%" />
              <SkeletonLine $h={24} $w="55%" />
              <SkeletonLine $h={14} $w="40%" />
            </SkeletonInfoTop>
            <SkeletonActionsRow>
              <SkeletonLine $h={38} $w="50%" />
              <SkeletonLine $h={38} $w="50%" />
            </SkeletonActionsRow>
          </SkeletonInfo>
        </SkeletonCard>
      ))}
    </SkeletonGrid>
  );
}

const ScrollFadeWrapOuter = styled.div`
  position: relative;
  overflow: hidden;
  margin: 0 -8px;
  @media (min-width: 600px) {
    margin: 0;
  }
  &::after {
    content: '';
    position: absolute;
    right: 0;
    top: 0;
    bottom: 0;
    width: 48px;
    background: linear-gradient(to right, transparent, ${theme.bg});
    pointer-events: none;
    z-index: 1;
    display: none;
    @media (min-width: 600px) {
      display: block;
    }
  }
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 48px;
    background: linear-gradient(to left, transparent, ${theme.bg});
    pointer-events: none;
    z-index: 1;
    opacity: ${(p) => (p.$showLeft ? 1 : 0)};
    transition: opacity 0.2s;
    display: none;
    @media (min-width: 600px) {
      display: block;
    }
  }
`;

function ScrollFadeWrap({ children }) {
  const scrollRef = useRef(null);
  const [scrolledLeft, setScrolledLeft] = useState(false);

  useEffect(() => {
    const el = scrollRef.current?.querySelector('[data-scroll]');
    if (!el) return;
    const handler = () => setScrolledLeft(el.scrollLeft > 8);
    el.addEventListener('scroll', handler, { passive: true });
    return () => el.removeEventListener('scroll', handler);
  }, []);

  return (
    <ScrollFadeWrapOuter ref={scrollRef} $showLeft={scrolledLeft}>
      {children}
    </ScrollFadeWrapOuter>
  );
}

const GenreScroll = styled.div`
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 0 48px 4px 12px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
  @media (min-width: 600px) {
    padding: 0 48px 4px 0;
  }
`;

const GenreTile = styled.button`
  flex-shrink: 0;
  width: 108px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  position: relative;
`;

const GenrePoster = styled.div`
  width: 108px;
  height: 151px;
  border-radius: ${theme.radius};
  overflow: hidden;
  background: ${theme.bgCard};
  position: relative;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: ${theme.radius};
    background: rgba(0,0,0,0.6);
    pointer-events: none;
  }
`;

const GenreLabel = styled.span`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 8px;
  font-size: 16px;
  font-family: ${theme.fontDisplay};
  color: ${theme.text};
  text-align: center;
  line-height: 1.2;
  z-index: 1;
`;

const StudioScroll = styled.div`
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 0 48px 4px 12px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
  @media (min-width: 600px) {
    padding: 0 48px 4px 0;
  }
`;

const StudioTile = styled.button`
  flex-shrink: 0;
  width: 164px;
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
  width: 164px;
  height: 80px;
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
    filter: ${props => props.$useOriginal ? 'none' : 'brightness(0) invert(1)'};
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


const FriendsScroll = styled.div`
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 0 48px 4px 12px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
  @media (min-width: 600px) {
    padding: 0 48px 4px 0;
  }
`;

const FriendMovieTile = styled.button`
  flex-shrink: 0;
  width: 108px;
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
  width: 108px;
  height: 151px;
  border-radius: ${theme.radius};
  overflow: hidden;
  background: ${theme.bgCard};
  img.poster {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 48px;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.55) 0%, transparent 100%);
    pointer-events: none;
  }
`;

const FriendAvatarStack = styled.div`
  position: absolute;
  bottom: 6px;
  right: 6px;
  display: flex;
  flex-direction: row;
  z-index: 1;
`;

const FriendAvatar = styled.img`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid ${theme.bgCard};
  object-fit: cover;
  display: block;
  flex-shrink: 0;
  &:not(:first-child) {
    margin-left: -6px;
  }
`;

const FriendAvatarFallback = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid ${theme.bgCard};
  background: ${theme.accent};
  color: ${theme.bg};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-family: ${theme.font};
  flex-shrink: 0;
  &:not(:first-child) {
    margin-left: -6px;
  }
`;


const STUDIO_COLORS = {
  2:      '#0163A4', // Disney
  3:      '#000000', // Pixar
  4:      '#0166A4', // Paramount
  12:     '#05007E', // New Line
  14:     '#2a1b5c', // Miramax
  25:     '#666666', // 20th Century Fox
  33:     '#0a2b6e', // Universal
  34:     '#1a3a5a', // Columbia
  174:    '#0f2d6e', // Warner Bros.
  420:    '#ffffff', // Marvel Studios
  1632:   '#202A5D', // Lionsgate
  2739:   '#000000', // IFC Films
  3287:   '#000000', // Blumhouse / Screen Gems
  10146:  '#141414', // Focus Features
  10342:  '#2a3d58', // Studio Ghibli
  41077:  '#000000', // A24
  108222: '#0F0F0F', // Annapurna
};

// Studios with light backgrounds where logos should be darkened instead of inverted
const LIGHT_BG_STUDIOS = new Set([420, 25]); // Marvel, 20th Century Fox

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
  const [genresLoading, setGenresLoading] = useState(true);
  const [studiosLoading, setStudiosLoading] = useState(true);
  const [selectedFriendMovie, setSelectedFriendMovie] = useState(null);
  const { moviesWithFriends, loading: friendsLoading } = useFriendsWatchlists(user?.uid);

  useEffect(() => {
    getPopularMovies()
      .then(setPopular)
      .finally(() => setPopularLoading(false));
    getGenresWithPosters().then((data) => { setGenres(data); setGenresLoading(false); });
    getStudiosWithLogos().then(async (list) => {
      setStudios(list.map(s => ({ ...s, bgColor: STUDIO_COLORS[s.id] || '#1c2a3a', isColored: false, lightBg: LIGHT_BG_STUDIOS.has(s.id) })));
      setStudiosLoading(false);
      const colorResults = await Promise.all(
        list.map(s => s.logoPath ? analyzeLogoColor(`${LOGO_BASE}${s.logoPath}`) : Promise.resolve(false))
      );
      setStudios(list.map((s, i) => ({
        ...s,
        isColored: colorResults[i],
        lightBg: LIGHT_BG_STUDIOS.has(s.id),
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
          <SearchIcon><i className="fa-solid fa-magnifying-glass" /></SearchIcon>
          <SearchInput
            type="text"
            placeholder="Search for a film"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                handleSearch('');
                e.target.blur();
              }
            }}
          />
          {query && (
            <ClearBtn onClick={() => handleSearch('')}><i className="fa-solid fa-xmark" /></ClearBtn>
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
            <SkeletonMovieCards count={3} />
          ) : results.length > 0 ? (
            <MovieGrid movies={results} />
          ) : (
            <EmptyState icon="—" message="No results. Try a different search." />
          )}
        </>
      ) : (
        <>
          {(friendsLoading || moviesWithFriends.length > 0) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <SectionHeader>
                <SectionTitle>From Friends' Lists</SectionTitle>
              </SectionHeader>
              <ScrollFadeWrap>
              <FriendsScroll data-scroll>
                {friendsLoading
                  ? Array.from({ length: 5 }).map((_, i) => <SkeletonFriendTileBox key={i} />)
                  : moviesWithFriends.slice(0, 10).map(({ movie, friends: movieFriends }) => (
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
                    </FriendMovieTile>
                  ))
                }
              </FriendsScroll>
              </ScrollFadeWrap>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <SectionHeader>
              <SectionTitle>Popular Now</SectionTitle>
            </SectionHeader>
            {popularLoading ? (
              <SkeletonMovieCards count={3} />
            ) : (
              <MovieGrid movies={popular.slice(0, 3)} />
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <SectionHeader>
              <SectionTitle>Explore by Genre</SectionTitle>
            </SectionHeader>
            <ScrollFadeWrap>
              <GenreScroll data-scroll>
                {genresLoading
                  ? Array.from({ length: 8 }).map((_, i) => <SkeletonGenreTileBox key={i} />)
                  : genres.map((g) => (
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
                      <GenreLabel>{g.name === 'Documentary' ? 'Docs' : g.name}</GenreLabel>
                    </GenreTile>
                  ))
                }
              </GenreScroll>
            </ScrollFadeWrap>
          </div>

          {!popularLoading && popular.length > 3 && (
            <MovieGrid movies={popular.slice(3, 6)} />
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <SectionHeader>
              <SectionTitle>Browse by Studio</SectionTitle>
            </SectionHeader>
            <ScrollFadeWrap>
              <StudioScroll data-scroll>
                {studiosLoading
                  ? Array.from({ length: 6 }).map((_, i) => <SkeletonStudioTileBox key={i} />)
                  : studios.map((s) => (
                    <StudioTile key={s.id} onClick={() => navigate(`/studio/${s.id}`)}>
                      <StudioLogo $bgColor={s.bgColor} $useOriginal={[174, 420, 3287, 108222, 2739].includes(s.id)}>
                        {s.logoPath
                          ? <img src={`${LOGO_BASE}${s.logoPath}`} alt={s.name} loading="lazy" />
                          : <StudioLogoText>{s.name}</StudioLogoText>
                        }
                      </StudioLogo>
                    </StudioTile>
                  ))
                }
              </StudioScroll>
            </ScrollFadeWrap>
          </div>

          {!popularLoading && popular.length > 6 && (
            <MovieGrid movies={popular.slice(6)} />
          )}
        </>
      )}
    </Page>
  );
}
