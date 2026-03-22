import React from 'react';
import styled from 'styled-components';
import MovieCard from './MovieCard';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1px;
  border: 1px solid #0a0a0a;

  @media (max-width: 480px) {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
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
