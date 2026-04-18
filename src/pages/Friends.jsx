import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';
import { useFriendLists } from '../hooks/useFriendLists';
import { useMovieLists } from '../contexts/MovieListContext';
import { IMG_BASE } from '../api/tmdb';
import {
  getListsConnection,
  connectListsApp,
  disconnectListsApp,
  syncListsApp,
} from '../api/marqueue';

const LISTS_CONNECT_URL = 'https://lists.fcc.lol/connect?app=Marqueue';

const Page = styled.div`
  padding: calc(${theme.headerHeight} + 32px) 8px 48px;
  max-width: 1200px;
  @media (min-width: 600px) {
    padding-left: 16px;
    padding-right: 16px;
  }
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Section = styled.section`
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SectionTitle = styled.h2`
  font-size: 12px;
  font-weight: 500;
  font-family: ${theme.font};
  color: ${theme.textMuted};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 0 8px;
  padding-bottom: 0;
`;

const FriendsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  @media (min-width: 600px) {
    grid-template-columns: repeat(4, 1fr);
  }
  @media (min-width: 900px) {
    grid-template-columns: repeat(6, 1fr);
  }
`;

const FriendCardWrap = styled.div`
  background: ${theme.bgCard};
  border-radius: 16px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: background 0.1s;
  &:hover {
    background: ${theme.bgCardHover};
  }
`;

const Avatar = styled.img`
  width: 56px;
  height: 56px;
  border-radius: 28px;
  display: block;
`;

const AvatarFallback = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 28px;
  background: ${theme.accent};
  color: ${theme.bg};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 18px;
`;

const FriendName = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 14px;
  font-weight: 400;
  color: ${theme.text};
  text-align: center;
`;

const OverlapSection = styled.div`
  text-align: center;
  margin-top: -4px;
`;

const OverlapLabel = styled.div`
  font-size: 8px;
  font-family: ${theme.font};
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${theme.textDimmed};
`;

const OverlapCount = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 24px;
  color: ${theme.textDimmed};
  margin-top: 4px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const OverlapPosters = styled.div`
  position: relative;
  display: flex;
  gap: 3px;
  justify-content: center;
  margin-top: 4px;
`;

const OverlapCountOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${theme.fontDisplay};
  font-size: 24px;
  color: ${theme.text};
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.9);
  background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.5) 0%, transparent 70%);
`;

const OverlapPoster = styled.img`
  width: 28px;
  height: 42px;
  object-fit: cover;
  border-radius: 3px;
`;

// Pending / Add friend styles
const AddFriendRow = styled.div`
  display: flex;
  gap: 8px;
`;

const Input = styled.input`
  flex: 1;
  padding: 14px 16px;
  background: ${theme.bgCard};
  border: none;
  border-radius: ${theme.radius};
  color: ${theme.text};
  font-size: 14px;
  font-family: ${theme.font};
  outline: none;
  &::placeholder {
    color: ${theme.text};
    opacity: 0.5;
    font-size: 14px;
    font-family: ${theme.font};
  }
`;

const Btn = styled.button`
  padding: 14px 20px;
  border: none;
  border-radius: ${theme.radius};
  background: rgba(254,178,0,0.1);
  color: ${theme.accent};
  font-size: 12px;
  font-weight: 500;
  font-family: ${theme.font};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.1s;
  &:hover {
    opacity: 0.8;
  }
  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

const FeedbackMsg = styled.p`
  margin: 0;
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  color: ${(p) => (p.$error ? theme.danger : theme.seen)};
`;

const PendingItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  background: ${theme.bgCard};
  border-radius: ${theme.radius};
`;

const PendingAvatar = styled.img`
  width: 32px;
  height: 32px;
  border-radius: 16px;
  display: block;
  flex-shrink: 0;
`;

const PendingAvatarFallback = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 16px;
  background: ${theme.accent};
  color: ${theme.bg};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
  flex-shrink: 0;
`;

const PendingName = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 16px;
  font-weight: 400;
  color: ${theme.text};
`;

const ActionRow = styled.div`
  display: flex;
  gap: 8px;
`;

const SmallBtn = styled.button`
  padding: 8px 12px;
  border: none;
  border-radius: ${theme.radiusSm};
  background: ${(p) => p.$bg || 'rgba(255,242,212,0.1)'};
  color: ${(p) => p.$color || theme.text};
  font-size: 12px;
  font-family: ${theme.font};
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: opacity 0.1s;
  &:hover {
    opacity: 0.7;
  }
`;

const FriendInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const FriendEmail = styled.div`
  font-size: 12px;
  font-family: ${theme.font};
  color: ${theme.textDimmed};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const PendingBadge = styled.span`
  font-size: 12px;
  font-family: ${theme.font};
  padding: 4px 10px;
  letter-spacing: 0.04em;
  background: ${theme.watchlistBg};
  color: ${theme.watchlist};
  border-radius: ${theme.radiusSm};
`;

const Empty = styled.p`
  color: ${theme.textDimmed};
  font-size: 14px;
  font-family: ${theme.font};
  margin: 0;
  line-height: 1.6;
  background: ${theme.bgCard};
  border-radius: ${theme.radius};
  padding: 24px 16px;
`;

const InviteBox = styled.div`
  display: flex;
  gap: 8px;
  align-items: stretch;
`;

const InviteLink = styled.div`
  flex: 1;
  padding: 14px 16px;
  background: ${theme.bgCard};
  border: none;
  border-radius: ${theme.radius};
  color: ${theme.textDimmed};
  font-size: 14px;
  font-family: ${theme.font};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: flex;
  align-items: center;
`;

const CopyBtn = styled.button`
  padding: 14px 20px;
  border: none;
  border-radius: ${theme.radius};
  background: rgba(255,242,212,0.1);
  color: ${theme.text};
  font-size: 12px;
  font-weight: 500;
  font-family: ${theme.font};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.1s;
  &:hover {
    opacity: 0.7;
  }
`;

const ListsAppRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: ${theme.bgCard};
  border-radius: ${theme.radius};
`;

const ListsAppStatus = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ListsAppStatusLine = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 16px;
  color: ${theme.text};
`;

const ListsAppStatusSub = styled.div`
  font-size: 12px;
  font-family: ${theme.font};
  color: ${theme.textDimmed};
`;

function ListsAppSection() {
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(null); // 'connect' | 'disconnect' | 'sync'
  const [error, setError] = useState(null);
  const [lastSync, setLastSync] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const data = await getListsConnection();
      setConnected(!!data.connected);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    function onMessage(e) {
      if (e.data?.type !== 'lists-api-key' || !e.data.apiKey) return;
      setBusy('connect');
      setError(null);
      connectListsApp(e.data.apiKey)
        .then(() => setConnected(true))
        .catch((err) => setError(err.message))
        .finally(() => setBusy(null));
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const handleConnect = () => {
    setError(null);
    window.open(
      LISTS_CONNECT_URL,
      'lists-connect',
      'width=420,height=600,left=200,top=200',
    );
  };

  const handleDisconnect = async () => {
    setBusy('disconnect');
    setError(null);
    try {
      await disconnectListsApp();
      setConnected(false);
      setLastSync(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  const handleSync = async () => {
    setBusy('sync');
    setError(null);
    try {
      const result = await syncListsApp();
      setLastSync(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  if (loading) return null;

  const syncSummary = lastSync
    ? `Pulled ${lastSync.pulled.watchlist + lastSync.pulled.seen}, pushed ${
        lastSync.pushed.watchlist + lastSync.pushed.seen
      }`
    : null;

  return (
    <Section>
      <SectionTitle>Lists App</SectionTitle>
      <ListsAppRow>
        <ListsAppStatus>
          <ListsAppStatusLine>
            {connected ? 'Connected' : 'Not connected'}
          </ListsAppStatusLine>
          <ListsAppStatusSub>
            {error
              ? error
              : syncSummary
              ? syncSummary
              : connected
              ? 'Changes mirror automatically. Use Sync to pull in items added elsewhere.'
              : 'Sign in to Lists App to sync your watchlist and seen movies.'}
          </ListsAppStatusSub>
        </ListsAppStatus>
        {connected ? (
          <ActionRow>
            <SmallBtn onClick={handleSync} disabled={busy === 'sync'}>
              {busy === 'sync' ? 'Syncing…' : 'Sync'}
            </SmallBtn>
            <SmallBtn
              $color={theme.danger}
              $bg={theme.dangerBg}
              onClick={handleDisconnect}
              disabled={busy === 'disconnect'}
            >
              {busy === 'disconnect' ? '…' : 'Disconnect'}
            </SmallBtn>
          </ActionRow>
        ) : (
          <Btn onClick={handleConnect} disabled={busy === 'connect'}>
            {busy === 'connect' ? 'Connecting…' : 'Connect'}
          </Btn>
        )}
      </ListsAppRow>
    </Section>
  );
}

function UserAvatarSmall({ photoURL, displayName }) {
  if (photoURL) return <PendingAvatar src={photoURL} alt={displayName} />;
  return (
    <PendingAvatarFallback>{displayName?.[0]?.toUpperCase() || '?'}</PendingAvatarFallback>
  );
}

function FriendCard({ friend }) {
  const navigate = useNavigate();
  const { friendWatchlist, loading } = useFriendLists(friend.uid);
  const { watchlist } = useMovieLists();

  const overlapMovies = !loading
    ? friendWatchlist.filter((m) => watchlist.some((w) => String(w.movieId) === String(m.movieId)))
    : null;

  return (
    <FriendCardWrap onClick={() => navigate(`/compare/${friend.uid}`)}>
      {friend.photoURL ? (
        <Avatar src={friend.photoURL} alt={friend.displayName} />
      ) : (
        <AvatarFallback>{friend.displayName?.[0]?.toUpperCase() || '?'}</AvatarFallback>
      )}
      <FriendName>{friend.displayName}</FriendName>
      {overlapMovies !== null && (
        <OverlapSection>
          <OverlapLabel>Queue overlap</OverlapLabel>
          {overlapMovies.length > 0 ? (
            <OverlapPosters>
              {overlapMovies.filter((m) => m.posterPath).slice(0, 3).map((m) => (
                <OverlapPoster key={m.movieId} src={`${IMG_BASE}${m.posterPath}`} alt={m.title} />
              ))}
              <OverlapCountOverlay>{overlapMovies.length}</OverlapCountOverlay>
            </OverlapPosters>
          ) : (
            <OverlapCount>0</OverlapCount>
          )}
        </OverlapSection>
      )}
    </FriendCardWrap>
  );
}

export default function Friends() {
  const { user } = useAuth();
  const { friends, pendingReceived, pendingSent, sendFriendRequest, acceptRequest, declineRequest } =
    useFriends(user?.uid);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [copied, setCopied] = useState(false);

  const inviteLink = user
    ? `${window.location.origin}/add/${user.uid}`
    : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    setFeedback(null);
    try {
      const target = await sendFriendRequest(email.trim());
      setEmail('');
      setFeedback({ ok: true, msg: `Request sent to ${target.displayName}` });
    } catch (err) {
      setFeedback({ ok: false, msg: err.message });
    } finally {
      setSending(false);
    }
  };

  return (
    <Page>
      <Section>
        <SectionTitle>Friends — {friends.length}</SectionTitle>
        {friends.length === 0 ? (
          <Empty>No friends yet — add someone below.</Empty>
        ) : (
          <FriendsGrid>
            {friends.map((friend) => (
              <FriendCard key={friend.uid} friend={friend} />
            ))}
          </FriendsGrid>
        )}
      </Section>

      {pendingReceived.length > 0 && (
        <Section>
          <SectionTitle>Pending — Incoming</SectionTitle>
          {pendingReceived.map((req) => (
            <PendingItem key={req.id}>
              <UserAvatarSmall
                photoURL={req.fromPhotoURL}
                displayName={req.fromDisplayName}
              />
              <FriendInfo>
                <PendingName>{req.fromDisplayName}</PendingName>
                <FriendEmail>{req.fromEmail}</FriendEmail>
              </FriendInfo>
              <PendingBadge>Request</PendingBadge>
              <ActionRow>
                <SmallBtn
                  $color={theme.seen}
                  $bg={theme.seenBg}
                  onClick={() => acceptRequest(req.id)}
                >
                  Accept
                </SmallBtn>
                <SmallBtn
                  $color={theme.danger}
                  $bg={theme.dangerBg}
                  onClick={() => declineRequest(req.id)}
                >
                  Decline
                </SmallBtn>
              </ActionRow>
            </PendingItem>
          ))}
        </Section>
      )}

      {pendingSent.length > 0 && (
        <Section>
          <SectionTitle>Pending — Sent</SectionTitle>
          {pendingSent.map((req) => (
            <PendingItem key={req.id}>
              <UserAvatarSmall
                photoURL={req.toPhotoURL}
                displayName={req.toDisplayName}
              />
              <FriendInfo>
                <PendingName>{req.toDisplayName}</PendingName>
                <FriendEmail>{req.toEmail}</FriendEmail>
              </FriendInfo>
              <PendingBadge>Pending</PendingBadge>
            </PendingItem>
          ))}
        </Section>
      )}

      <ListsAppSection />

      <Section>
        <SectionTitle>Invite Link</SectionTitle>
        <InviteBox>
          <InviteLink title={inviteLink}>{inviteLink}</InviteLink>
          <CopyBtn onClick={handleCopy}>{copied ? 'Copied' : 'Copy'}</CopyBtn>
        </InviteBox>
      </Section>

      <Section>
        <SectionTitle>Add by Email</SectionTitle>
        <form onSubmit={handleSend}>
          <AddFriendRow>
            <Input
              type="email"
              placeholder="Email address…"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Btn type="submit" disabled={sending || !email.trim()}>
              {sending ? 'Sending…' : 'Send'}
            </Btn>
          </AddFriendRow>
        </form>
        {feedback && (
          <FeedbackMsg $error={!feedback.ok}>{feedback.msg}</FeedbackMsg>
        )}
      </Section>
    </Page>
  );
}
