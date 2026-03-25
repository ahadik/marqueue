import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import styled, { keyframes } from 'styled-components';
import { theme } from '../theme';

const slideUp = keyframes`
  from { transform: translate(-50%, 12px); opacity: 0; }
  to   { transform: translate(-50%, 0);    opacity: 1; }
`;

const Wrapper = styled.div`
  position: fixed;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2000;
  background: ${theme.bgCard};
  border: 1px solid rgba(255, 242, 212, 0.15);
  border-radius: ${theme.radius};
  padding: 12px 20px;
  font-family: ${theme.font};
  font-size: 13px;
  color: ${theme.text};
  display: flex;
  align-items: center;
  gap: 9px;
  white-space: nowrap;
  box-shadow: 0 6px 28px rgba(0, 0, 0, 0.55);
  animation: ${slideUp} 0.18s ease;
  pointer-events: none;
`;

export default function Toast({ message, icon, iconColor, duration = 2500, onDone }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, duration);
    return () => clearTimeout(t);
  }, [message, duration, onDone]);

  if (!message) return null;

  return createPortal(
    <Wrapper>
      {icon && <i className={icon} style={{ color: iconColor, fontSize: 14 }} />}
      {message}
    </Wrapper>,
    document.body
  );
}
