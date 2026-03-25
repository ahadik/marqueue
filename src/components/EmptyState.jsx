import React from 'react';
import styled from 'styled-components';
import { theme } from '../theme';

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 24px;
  color: ${theme.textDimmed};
  text-align: center;
  gap: 16px;
  background: ${theme.bgCard};
  border: none;
  border-radius: ${theme.radius};
`;

const Icon = styled.div`
  font-size: 28px;
  opacity: 0.4;
`;

const Message = styled.p`
  font-size: 14px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  margin: 0;
  max-width: 300px;
  line-height: 1.6;
`;

export default function EmptyState({ icon = '—', message }) {
  return (
    <Wrap>
      <Icon>{icon}</Icon>
      <Message>{message}</Message>
    </Wrap>
  );
}
