import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { useAuth } from '../contexts/AuthContext';

const Page = styled.div`
  min-height: 100vh;
  background: ${theme.bg};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const Panel = styled.div`
  background: ${theme.bgCard};
  border-radius: ${theme.radiusCard};
  padding: 48px 40px;
  max-width: 360px;
  width: 100%;
`;

const Logo = styled.h1`
  font-size: 24px;
  font-weight: 400;
  font-family: ${theme.fontDisplay};
  color: ${theme.text};
  margin: 0 0 4px;
  letter-spacing: 0.01em;
  text-transform: uppercase;
  span {
    color: ${theme.accent};
  }
`;

const Tagline = styled.p`
  color: ${theme.textMuted};
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  margin: 0 0 40px;
  line-height: 1.8;
`;

const Divider = styled.hr`
  border: none;
  border-top: 1px solid ${theme.border};
  margin: 0 0 24px;
`;

const Features = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 40px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Feature = styled.li`
  display: flex;
  align-items: baseline;
  gap: 10px;
  color: ${theme.textMuted};
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  line-height: 1.6;

  &::before {
    content: '—';
    color: ${theme.accent};
    flex-shrink: 0;
  }
`;

const GoogleBtn = styled.button`
  width: 100%;
  padding: 14px 20px;
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  background: transparent;
  color: ${theme.text};
  font-size: 12px;
  font-weight: 500;
  font-family: ${theme.font};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  transition: background 0.1s, color 0.1s;
  &:hover {
    background: ${theme.text};
    color: ${theme.bg};
  }
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 48 48">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

const ErrorMsg = styled.p`
  color: ${theme.danger};
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  margin: 12px 0 0;
`;

export default function Login() {
  const { signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithGoogle();
      navigate(searchParams.get('next') || '/');
    } catch (err) {
      setError('Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <Panel>
        <Logo>
          Mar<span>queue</span>
        </Logo>
        <Tagline>
          Track films. Share lists. Find what to watch next.
        </Tagline>

        <Divider />

        <Features>
          <Feature>Search millions of films from TMDB</Feature>
          <Feature>Track seen films and build your queue</Feature>
          <Feature>Compare lists with friends</Feature>
        </Features>

        <GoogleBtn onClick={handleSignIn} disabled={loading}>
          <GoogleIcon />
          {loading ? 'Signing in…' : 'Continue with Google'}
        </GoogleBtn>

        {error && <ErrorMsg>{error}</ErrorMsg>}
      </Panel>
    </Page>
  );
}
