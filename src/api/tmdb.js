const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE = 'https://api.themoviedb.org/3';
export const IMG_BASE = 'https://image.tmdb.org/t/p/w500';
export const LOGO_BASE = 'https://image.tmdb.org/t/p/w300';
export const PROVIDER_LOGO_BASE = 'https://image.tmdb.org/t/p/w45';

export const STUDIOS = [
  { id: 2,      name: 'Disney' },
  { id: 3,      name: 'Pixar' },
  { id: 4,      name: 'Paramount' },
  { id: 12,     name: 'New Line Cinema' },
  { id: 25,     name: '20th Century' },
  { id: 33,     name: 'Universal' },
  { id: 34,     name: 'Columbia' },
  { id: 174,    name: 'Warner Bros.' },
  { id: 420,    name: 'Marvel Studios' },
  { id: 1632,   name: 'Lionsgate' },
  { id: 14,     name: 'Miramax' },
  { id: 10342,  name: 'Studio Ghibli' },
  { id: 41077,  name: 'A24' },
  { id: 10146,  name: 'Focus Features' },
  { id: 3287,   name: 'Blumhouse' },
  { id: 108222, name: 'Annapurna' },
  { id: 2739,   name: 'IFC Films' },
];

export const GENRE_MAP = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
  80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
  14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
  9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
  53: 'Thriller', 10752: 'War', 37: 'Western',
};

async function tmdbFetch(path) {
  const res = await fetch(`${BASE}${path}&api_key=${API_KEY}`);
  if (!res.ok) throw new Error('TMDB request failed');
  return res.json();
}

export async function searchMovies(query) {
  if (!query.trim()) return [];
  const data = await tmdbFetch(
    `/search/movie?query=${encodeURIComponent(query)}&language=en-US&include_adult=false`
  );
  return data.results || [];
}

export async function getPopularMovies() {
  const data = await tmdbFetch('/movie/popular?language=en-US&page=1');
  return data.results || [];
}

export async function getMovieDetails(movieId) {
  return tmdbFetch(`/movie/${movieId}?language=en-US&append_to_response=credits`);
}

export async function getGenres() {
  const data = await tmdbFetch('/genre/movie/list?language=en-US');
  return data.genres || [];
}

export async function getMoviesByGenre(genreId, page = 1) {
  const data = await tmdbFetch(
    `/discover/movie?with_genres=${genreId}&language=en-US&sort_by=popularity.desc&page=${page}&include_adult=false`
  );
  return data.results || [];
}

export async function getGenresWithPosters() {
  const [genres, page1, page2, page3] = await Promise.all([
    getGenres(),
    tmdbFetch('/movie/popular?language=en-US&page=1'),
    tmdbFetch('/movie/popular?language=en-US&page=2'),
    tmdbFetch('/movie/popular?language=en-US&page=3'),
  ]);
  const allMovies = [
    ...(page1.results || []),
    ...(page2.results || []),
    ...(page3.results || []),
  ];
  const used = new Set();
  const results = genres.map((g) => {
    const movie = allMovies.find(
      (m) => m.genre_ids?.includes(g.id) && m.poster_path && !used.has(m.id)
    );
    if (movie) used.add(movie.id);
    return {
      ...g,
      posterPath: movie?.poster_path || null,
      representativeTitle: movie?.title || null,
    };
  });

  const missing = results.filter((g) => !g.posterPath);
  if (missing.length > 0) {
    const fills = await Promise.all(
      missing.map((g) =>
        tmdbFetch(
          `/discover/movie?with_genres=${g.id}&language=en-US&sort_by=popularity.desc&page=1&include_adult=false`
        ).then((d) => {
          const movie = (d.results || []).find((m) => m.poster_path && !used.has(m.id));
          if (movie) used.add(movie.id);
          return { id: g.id, posterPath: movie?.poster_path || null, title: movie?.title || null };
        })
      )
    );
    const fillMap = Object.fromEntries(fills.map((f) => [f.id, f]));
    for (const g of results) {
      if (!g.posterPath && fillMap[g.id]?.posterPath) {
        g.posterPath = fillMap[g.id].posterPath;
        g.representativeTitle = fillMap[g.id].title;
      }
    }
  }

  return results;
}

export async function getStudiosWithLogos() {
  return Promise.all(
    STUDIOS.map(s =>
      tmdbFetch(`/company/${s.id}?language=en-US`)
        .then(data => ({ ...s, logoPath: data.logo_path || null }))
        .catch(() => ({ ...s, logoPath: null }))
    )
  );
}

export async function getMoviesByStudio(companyId, page = 1) {
  const data = await tmdbFetch(
    `/discover/movie?with_companies=${companyId}&language=en-US&sort_by=popularity.desc&page=${page}&include_adult=false`
  );
  return data.results || [];
}

export async function getWatchProviders(movieId) {
  const data = await tmdbFetch(`/movie/${movieId}/watch/providers?language=en-US`);
  const region = data.results?.US || null;
  if (!region) return null;
  return {
    link: region.link || null,
    streaming: region.flatrate || [],
  };
}

export async function getMoviesByActor(personId) {
  const data = await tmdbFetch(`/person/${personId}/movie_credits?language=en-US`);
  return (data.cast || [])
    .filter((m) => m.poster_path && m.release_date)
    .sort((a, b) => new Date(b.release_date) - new Date(a.release_date))
    .slice(0, 30);
}

export function formatMovie(movie) {
  // Already in app format (stored in user lists)
  if (movie.movieId) return movie;

  const genres = (movie.genres?.map((g) => g.name)) ||
    (movie.genre_ids?.map((id) => GENRE_MAP[id]).filter(Boolean)) ||
    [];
  return {
    movieId: String(movie.id),
    title: movie.title,
    posterPath: movie.poster_path || null,
    overview: movie.overview || '',
    releaseDate: movie.release_date || '',
    voteAverage: movie.vote_average || 0,
    genres,
  };
}
