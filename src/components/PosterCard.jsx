import React from 'react';
import styled from 'styled-components';
import { theme } from '../theme';
import { IMG_BASE } from '../api/tmdb';

const Card = styled.div`
  background: ${theme.bgCard};
  overflow: hidden;
  border-radius: ${theme.radius};
  position: relative;
  cursor: pointer;
  transition: background 0.1s;
  &:hover {
    background: ${theme.bgCardHover};
  }
`;

const Poster = styled.img`
  width: 100%;
  aspect-ratio: 2/3;
  object-fit: cover;
  display: block;
  border-radius: ${theme.radius};
`;

const NoPoster = styled.div`
  width: 100%;
  aspect-ratio: 2/3;
  background: ${theme.bgInput};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${theme.textMuted};
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  padding: 12px;
  text-align: center;
  box-sizing: border-box;
  border-radius: ${theme.radius};
`;

const FabRow = styled.div`
  position: absolute;
  bottom: 8px;
  right: 8px;
  display: flex;
  gap: 6px;
`;

const FabBtn = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: ${(p) => p.$bg || 'rgba(20,18,18,0.82)'};
  color: ${(p) => p.$color || theme.text};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ${(p) => p.$disabled ? 'default' : 'pointer'};
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  font-size: 14px;
  flex-shrink: 0;
  opacity: ${(p) => p.$disabled ? 0.3 : 1};
  transition: opacity 0.1s, transform 0.1s;
  &:hover {
    opacity: ${(p) => p.$disabled ? 0.3 : 0.8};
    transform: ${(p) => p.$disabled ? 'none' : 'scale(1.07)'};
  }
  &:active {
    transform: ${(p) => p.$disabled ? 'none' : 'scale(0.93)'};
  }
`;

/**
 * actions: Array of { icon, color, bg, onClick, title, disabled? }
 */
export default function PosterCard({ movie, onClick, actions = [] }) {
  return (
    <Card onClick={onClick}>
      {movie.posterPath ? (
        <Poster src={`${IMG_BASE}${movie.posterPath}`} alt={movie.title} loading="lazy" />
      ) : (
        <NoPoster>{movie.title}</NoPoster>
      )}
      {actions.length > 0 && (
        <FabRow>
          {actions.map((action, i) => (
            <FabBtn
              key={i}
              $color={action.color}
              $bg={action.bg}
              $disabled={action.disabled}
              disabled={action.disabled}
              title={action.title}
              onClick={(e) => {
                e.stopPropagation();
                if (!action.disabled) action.onClick();
              }}
            >
              <i className={action.icon} />
            </FabBtn>
          ))}
        </FabRow>
      )}
    </Card>
  );
}
