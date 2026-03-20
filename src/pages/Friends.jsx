import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';

const Page = styled.div`
  padding: calc(${theme.headerHeight} + 32px) 24px 48px;
  max-width: 800px;
  margin: 0 auto;
`;

const PageTitle = styled.h1`
  font-size: 24px;
  font-weight: 800;
  color: ${theme.text};
  margin: 0 0 32px;
`;

const Section = styled.section`
  margin-bottom: 40px;
`;

const SectionTitle = styled.h2`
  font-size: 14px;
  font-weight: 700;
  color: ${theme.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 0 0 16px;
`;

const AddFriendRow = styled.div`
  display: flex;
  gap: 8px;
`;

const Input = styled.input`
  flex: 1;
  padding: 12px 16px;
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  color: ${theme.text};
  font-size: 14px;
  outline: none;
  &::placeholder {
    color: ${theme.textMuted};
  }
  &:focus {
    border-color: ${theme.accent};
  }
`;

const Btn = styled.button`
  padding: 12px 20px;
  border-radius: ${theme.radius};
  border: none;
  background: ${theme.accent};
  color: ${theme.bg};
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.15s;
  &:hover {
    opacity: 0.9;
  }
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

const FeedbackMsg = styled.p`
  margin: 10px 0 0;
  font-size: 13px;
  color: ${(p) => (p.$error ? theme.danger : theme.seen)};
`;

const FriendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  margin-bottom: 8px;
`;

const Avatar = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid ${theme.border};
  flex-shrink: 0;
`;

const AvatarFallback = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${theme.accent};
  color: ${theme.bg};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 15px;
  flex-shrink: 0;
`;

const FriendInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const FriendName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${theme.text};
`;

const FriendEmail = styled.div`
  font-size: 12px;
  color: ${theme.textMuted};
`;

const ActionRow = styled.div`
  display: flex;
  gap: 6px;
`;

const SmallBtn = styled.button`
  padding: 6px 12px;
  border-radius: ${theme.radiusSm};
  border: 1px solid ${(p) => p.$borderColor || theme.border};
  background: ${(p) => p.$bg || 'transparent'};
  color: ${(p) => p.$color || theme.text};
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s;
  &:hover {
    opacity: 0.8;
  }
`;

const PendingBadge = styled.span`
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 20px;
  background: ${theme.watchlistBg};
  color: ${theme.watchlist};
  font-weight: 600;
`;

const Empty = styled.p`
  color: ${theme.textMuted};
  font-size: 14px;
  margin: 0;
`;

const InviteBox = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const InviteLink = styled.div`
  flex: 1;
  padding: 12px 16px;
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  color: ${theme.textMuted};
  font-size: 13px;
  font-family: monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const CopyBtn = styled.button`
  padding: 12px 20px;
  border-radius: ${theme.radius};
  border: 1px solid ${theme.border};
  background: transparent;
  color: ${theme.text};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s;
  &:hover {
    background: ${theme.bgCard};
  }
`;

function UserAvatar({ photoURL, displayName }) {
  if (photoURL) return <Avatar src={photoURL} alt={displayName} />;
  return (
    <AvatarFallback>{displayName?.[0]?.toUpperCase() || '?'}</AvatarFallback>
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
      setFeedback({ ok: true, msg: `Request sent to ${target.displayName}!` });
    } catch (err) {
      setFeedback({ ok: false, msg: err.message });
    } finally {
      setSending(false);
    }
  };

  return (
    <Page>
      <PageTitle>Friends</PageTitle>

      <Section>
        <SectionTitle>Your Invite Link</SectionTitle>
        <InviteBox>
          <InviteLink title={inviteLink}>{inviteLink}</InviteLink>
          <CopyBtn onClick={handleCopy}>{copied ? 'Copied!' : 'Copy'}</CopyBtn>
        </InviteBox>
      </Section>

      <Section>
        <SectionTitle>Add a Friend</SectionTitle>
        <form onSubmit={handleSend}>
          <AddFriendRow>
            <Input
              type="email"
              placeholder="Enter their email address…"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Btn type="submit" disabled={sending || !email.trim()}>
              {sending ? 'Sending…' : 'Send Request'}
            </Btn>
          </AddFriendRow>
        </form>
        {feedback && (
          <FeedbackMsg $error={!feedback.ok}>{feedback.msg}</FeedbackMsg>
        )}
      </Section>

      {pendingReceived.length > 0 && (
        <Section>
          <SectionTitle>Pending Requests</SectionTitle>
          {pendingReceived.map((req) => (
            <FriendItem key={req.id}>
              <UserAvatar
                photoURL={req.fromPhotoURL}
                displayName={req.fromDisplayName}
              />
              <FriendInfo>
                <FriendName>{req.fromDisplayName}</FriendName>
                <FriendEmail>{req.fromEmail}</FriendEmail>
              </FriendInfo>
              <PendingBadge>Wants to connect</PendingBadge>
              <ActionRow>
                <SmallBtn
                  $bg={theme.seenBg}
                  $color={theme.seen}
                  $borderColor={theme.seen}
                  onClick={() => acceptRequest(req.id)}
                >
                  Accept
                </SmallBtn>
                <SmallBtn
                  $bg={theme.dangerBg}
                  $color={theme.danger}
                  $borderColor={theme.danger}
                  onClick={() => declineRequest(req.id)}
                >
                  Decline
                </SmallBtn>
              </ActionRow>
            </FriendItem>
          ))}
        </Section>
      )}

      {pendingSent.length > 0 && (
        <Section>
          <SectionTitle>Sent Requests</SectionTitle>
          {pendingSent.map((req) => (
            <FriendItem key={req.id}>
              <UserAvatar
                photoURL={req.toPhotoURL}
                displayName={req.toDisplayName}
              />
              <FriendInfo>
                <FriendName>{req.toDisplayName}</FriendName>
                <FriendEmail>{req.toEmail}</FriendEmail>
              </FriendInfo>
              <PendingBadge>Pending</PendingBadge>
            </FriendItem>
          ))}
        </Section>
      )}

      <Section>
        <SectionTitle>Your Friends ({friends.length})</SectionTitle>
        {friends.length === 0 ? (
          <Empty>No friends yet — add someone above to get started!</Empty>
        ) : (
          friends.map((friend) => (
            <FriendItem key={friend.uid}>
              <UserAvatar
                photoURL={friend.photoURL}
                displayName={friend.displayName}
              />
              <FriendInfo>
                <FriendName>{friend.displayName}</FriendName>
                <FriendEmail>{friend.email}</FriendEmail>
              </FriendInfo>
              <SmallBtn
                $bg={theme.watchlistBg}
                $color={theme.watchlist}
                $borderColor={theme.watchlist}
                onClick={() => navigate(`/compare/${friend.uid}`)}
              >
                Compare Lists →
              </SmallBtn>
            </FriendItem>
          ))
        )}
      </Section>
    </Page>
  );
}
