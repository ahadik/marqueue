import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';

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
  padding: 0 8px;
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
  margin: 0;
  padding: 8px 0;
  border-bottom: 1px solid ${theme.border};
`;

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

const FriendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  background: ${theme.bgCard};
  border-radius: ${theme.radius};
`;

const Avatar = styled.img`
  width: 32px;
  height: 32px;
  border-radius: 16px;
  display: block;
  flex-shrink: 0;
`;

const AvatarFallback = styled.div`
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

const FriendInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const FriendName = styled.div`
  font-family: ${theme.fontDisplay};
  font-size: 16px;
  font-weight: 400;
  color: ${theme.text};
`;

const FriendEmail = styled.div`
  font-size: 12px;
  font-family: ${theme.font};
  color: ${theme.textDimmed};
`;

const ActionRow = styled.div`
  display: flex;
  gap: 8px;
`;

const SmallBtn = styled.button`
  padding: 8px 12px;
  border: 1px solid ${(p) => p.$borderColor || theme.border};
  border-radius: ${theme.radiusSm};
  background: transparent;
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
  border: 1px solid ${theme.watchlist};
  border-radius: ${theme.radiusSm};
`;

const Empty = styled.p`
  color: ${theme.textDimmed};
  font-size: 14px;
  font-family: ${theme.font};
  margin: 0;
  line-height: 1.6;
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

      {pendingReceived.length > 0 && (
        <Section>
          <SectionTitle>Pending — Incoming</SectionTitle>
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
              <PendingBadge>Request</PendingBadge>
              <ActionRow>
                <SmallBtn
                  $color={theme.seen}
                  $borderColor={theme.seen}
                  onClick={() => acceptRequest(req.id)}
                >
                  Accept
                </SmallBtn>
                <SmallBtn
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
          <SectionTitle>Pending — Sent</SectionTitle>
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
        <SectionTitle>Friends — {friends.length}</SectionTitle>
        {friends.length === 0 ? (
          <Empty>No friends yet — add someone above.</Empty>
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
                $color={theme.accent}
                $borderColor={theme.accent}
                onClick={() => navigate(`/compare/${friend.uid}`)}
              >
                Compare →
              </SmallBtn>
            </FriendItem>
          ))
        )}
      </Section>
    </Page>
  );
}
