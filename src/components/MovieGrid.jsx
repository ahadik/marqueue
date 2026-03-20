import React from 'react';
import styled from 'styled-components';
import MovieCard from './MovieCard';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;

  @media (max-width: 480px) {
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 12px;
  }
`;

export default function MovieGrid({ movies, showActions = true }) {
  return (
    <Grid>
      {movies.map((movie) => (
        <MovieCard
          key={movie.id ?? movie.movieId}
          movie={movie}
          showActions={showActions}
        />
      ))}
    </Grid>
  );
}
