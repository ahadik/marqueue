import React from 'react';
import styled from 'styled-components';
import MovieCard from './MovieCard';

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
`;

export default function MovieGrid({ movies, showActions = true }) {
  return (
    <List>
      {movies.map((movie) => (
        <MovieCard
          key={movie.id ?? movie.movieId}
          movie={movie}
          showActions={showActions}
        />
      ))}
    </List>
  );
}
