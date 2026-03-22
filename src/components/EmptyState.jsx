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
  gap: 16px;
  border: 1px solid ${theme.borderMuted};
`;

const Icon = styled.div`
  font-size: 28px;
  opacity: 0.4;
`;

const Message = styled.p`
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin: 0;
  max-width: 300px;
  line-height: 2;
`;

export default function EmptyState({ icon = '—', message }) {
  return (
    <Wrap>
      <Icon>{icon}</Icon>
      <Message>{message}</Message>
    </Wrap>
  );
}
