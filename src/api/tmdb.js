const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE = 'https://api.themoviedb.org/3';
export const IMG_BASE = 'https://image.tmdb.org/t/p/w500';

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
  return tmdbFetch(
    `/movie/${movieId}?language=en-US&append_to_response=credits`
  );
}

export function formatMovie(movie) {
  return {
    movieId: String(movie.id),
    title: movie.title,
    posterPath: movie.poster_path || null,
    overview: movie.overview || '',
    releaseDate: movie.release_date || '',
    voteAverage: movie.vote_average || 0,
  };
}
