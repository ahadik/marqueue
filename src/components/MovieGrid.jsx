import React from 'react';
import styled from 'styled-components';
import MovieCard from './MovieCard';

const Grid = styled.div`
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
