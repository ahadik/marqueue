import React from 'react';
import styled from 'styled-components';
import { theme } from '../theme';

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 24px;
  color: ${theme.textMuted};
  text-align: center;
  gap: 12px;
`;

const Icon = styled.div`
  font-size: 48px;
  opacity: 0.5;
`;

const Message = styled.p`
  font-size: 15px;
  margin: 0;
`;

export default function EmptyState({ icon = '🎬', message }) {
  return (
    <Wrap>
      <Icon>{icon}</Icon>
      <Message>{message}</Message>
    </Wrap>
  );
}
