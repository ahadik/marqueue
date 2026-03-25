import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';
import { useFriendLists } from '../hooks/useFriendLists';
import { useMovieLists } from '../contexts/MovieListContext';
import { IMG_BASE } from '../api/tmdb';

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
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 8px;
`;

const FriendCardWrap = styled.div`
  background: ${theme.bgCard};
  border-radius: ${theme.radius};
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
  transition: background 0.1s;
  &:hover {
    background: ${theme.bgCardHover};
  }
`;

const FriendTopRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding-left: 4px;
`;

const Avatar = styled.img`
  width: 44px;
  height: 44px;
  border-radius: 22px;
  display: block;
  flex-shrink: 0;
`;

const AvatarFallback = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 22px;
  background: ${theme.accent};
  color: ${theme.bg};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 16px;
  flex-shrink: 0;
`;

const FriendInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const FriendName = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 18px;
  font-weight: 400;
  color: ${theme.text};
`;

const FriendEmail = styled.div`
  font-size: 12px;
  font-family: ${theme.font};
  color: ${theme.textDimmed};
`;

const StatsRow = styled.div`
  display: flex;
  gap: 8px;
`;

const Stat = styled.div`
  flex: 1;
  background: rgba(255,242,212,0.05);
  border-radius: ${theme.radiusSm};
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const StatValue = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 20px;
  color: ${theme.text};
`;

const StatLabel = styled.div`
  font-size: 11px;
  font-family: ${theme.font};
  color: ${theme.textDimmed};
  letter-spacing: 0.04em;
`;

const OverlapTile = styled.div`
  background: rgba(255,242,212,0.05);
  border-radius: ${theme.radiusSm};
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const OverlapHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const OverlapTitle = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 20px;
  color: ${theme.text};
`;

const OverlapThumbnails = styled.div`
  display: flex;
  gap: 6px;
`;

const OverlapPoster = styled.img`
  width: 48px;
  height: 72px;
  object-fit: cover;
  border-radius: ${theme.radiusSm};
`;

const OverlapEmpty = styled.div`
  font-size: 12px;
  font-family: ${theme.font};
  color: ${theme.textDimmed};
  height: 72px;
  display: flex;
  align-items: center;
  background: ${theme.bgCard};
  border-radius: ${theme.radius};
  padding: 0 16px;
`;

// Pending / Add friend styles
const AddFriendRow = styled.div`
  display: flex;
  gap: 8px;
`;

const Input = styled.input`
  flex: 1;
  padding: 14px 16px;
  background: transparent;
  border: 1px solid ${theme.border};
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
  &:focus {
    border-color: ${theme.textDimmed};
  }
`;

const Btn = styled.button`
  padding: 14px 20px;
  border: 1px solid ${theme.accent};
  border-radius: ${theme.radius};
  background: transparent;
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
  background: transparent;
  border: 1px solid ${theme.border};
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
  white-space: nowrap;
  transition: background 0.1s, color 0.1s;
  &:hover {
    background: ${theme.text};
    color: ${theme.bg};
  }
`;

function UserAvatarSmall({ photoURL, displayName }) {
  if (photoURL) return <PendingAvatar src={photoURL} alt={displayName} />;
  return (
    <PendingAvatarFallback>{displayName?.[0]?.toUpperCase() || '?'}</PendingAvatarFallback>
  );
}

function FriendCard({ friend }) {
  const navigate = useNavigate();
  const { friendSeen, friendWatchlist, loading } = useFriendLists(friend.uid);
  const { watchlist } = useMovieLists();

  const overlapMovies = !loading
    ? friendWatchlist.filter((m) => watchlist.some((w) => String(w.movieId) === String(m.movieId)))
    : [];

  return (
    <FriendCardWrap onClick={() => navigate(`/compare/${friend.uid}`)}>
      <FriendTopRow>
        {friend.photoURL ? (
          <Avatar src={friend.photoURL} alt={friend.displayName} />
        ) : (
          <AvatarFallback>{friend.displayName?.[0]?.toUpperCase() || '?'}</AvatarFallback>
        )}
        <FriendInfo>
          <FriendName>{friend.displayName}</FriendName>
          <FriendEmail>{friend.email}</FriendEmail>
        </FriendInfo>
      </FriendTopRow>
      {!loading && (
        <>
          <OverlapTile>
            <OverlapHeader>
              <OverlapTitle>{overlapMovies.length} Queue overlap</OverlapTitle>
            </OverlapHeader>
            {overlapMovies.length > 0 ? (
              <OverlapThumbnails>
                {overlapMovies.slice(0, 3).map((m) => (
                  m.posterPath ? (
                    <OverlapPoster key={m.movieId} src={`${IMG_BASE}${m.posterPath}`} alt={m.title} />
                  ) : null
                ))}
              </OverlapThumbnails>
            ) : (
              <OverlapEmpty>No queue overlap yet — add more films!</OverlapEmpty>
            )}
          </OverlapTile>
          <StatsRow>
            <Stat>
              <StatValue>{friendSeen.length}</StatValue>
              <StatLabel>Seen</StatLabel>
            </Stat>
            <Stat>
              <StatValue>{friendWatchlist.length}</StatValue>
              <StatLabel>In queue</StatLabel>
            </Stat>
          </StatsRow>
        </>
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
