import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';

const Page = styled.div`
  min-height: 100vh;
  background: ${theme.bg};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const Card = styled.div`
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-radius: 20px;
  padding: 48px 40px;
  max-width: 400px;
  width: 100%;
  text-align: center;
`;

const Logo = styled.div`
  font-size: 28px;
  font-weight: 900;
  color: ${theme.accent};
  margin-bottom: 24px;
  letter-spacing: -1px;
  span {
    color: ${theme.text};
  }
`;

const Title = styled.h1`
  font-size: 20px;
  font-weight: 800;
  color: ${theme.text};
  margin: 0 0 10px;
`;

const Subtitle = styled.p`
  color: ${theme.textMuted};
  font-size: 14px;
  margin: 0 0 32px;
  line-height: 1.5;
`;

const StatusIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
`;

const Btn = styled(Link)`
  display: inline-block;
  margin-top: 24px;
  padding: 12px 28px;
  border-radius: ${theme.radius};
  background: ${theme.accent};
  color: ${theme.bg};
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  transition: opacity 0.15s;
  &:hover {
    opacity: 0.9;
  }
`;

export default function AddFriend() {
  const { uid } = useParams();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { sendFriendRequestByUid } = useFriends(user?.uid);
  const [status, setStatus] = useState('idle'); // idle | sending | success | error | self
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate(`/login?next=/add/${uid}`, { replace: true });
      return;
    }
    if (user.uid === uid) {
      setStatus('self');
      return;
    }
    setStatus('sending');
    sendFriendRequestByUid(uid)
      .then(() => setStatus('success'))
      .catch((err) => {
        if (err.message === 'Friend request already exists.') {
          setStatus('success');
        } else {
          setErrorMsg(err.message);
          setStatus('error');
        }
      });
  }, [authLoading, user, uid]);

  const content = {
    sending: { icon: '⏳', title: 'Sending request…', sub: '' },
    success: {
      icon: '🎉',
      title: 'Friend request sent!',
      sub: "You'll be connected once they accept.",
    },
    self: {
      icon: '😄',
      title: "That's your own link!",
      sub: 'Share it with someone else to connect with them.',
    },
    error: {
      icon: '❌',
      title: 'Something went wrong',
      sub: errorMsg || 'Please try again.',
    },
    idle: { icon: '⏳', title: 'Loading…', sub: '' },
  }[status];

  return (
    <Page>
      <Card>
        <Logo>
          Mar<span>queue</span>
        </Logo>
        <StatusIcon>{content.icon}</StatusIcon>
        <Title>{content.title}</Title>
        {content.sub && <Subtitle>{content.sub}</Subtitle>}
        {status !== 'sending' && status !== 'idle' && (
          <Btn to="/friends">Go to Friends</Btn>
        )}
      </Card>
    </Page>
  );
}
