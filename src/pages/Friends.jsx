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
  font-size: 12px;
  font-weight: 700;
  color: ${theme.text};
  letter-spacing: 0.2em;
  text-transform: uppercase;
  margin: 0 0 40px;
`;

const Section = styled.section`
  margin-bottom: 40px;
`;

const SectionTitle = styled.h2`
  font-size: 10px;
  font-weight: 700;
  color: ${theme.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.18em;
  margin: 0 0 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid ${theme.border};
`;

const AddFriendRow = styled.div`
  display: flex;
  gap: 0;
`;

const Input = styled.input`
  flex: 1;
  padding: 10px 14px;
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-right: none;
  color: ${theme.text};
  font-size: 12px;
  font-family: ${theme.font};
  outline: none;
  &::placeholder {
    color: ${theme.textMuted};
    font-size: 10px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  &:focus {
    background: ${theme.bg};
  }
`;

const Btn = styled.button`
  padding: 10px 18px;
  border: 1px solid ${theme.border};
  background: ${theme.text};
  color: ${theme.bg};
  font-size: 10px;
  font-weight: 700;
  font-family: ${theme.font};
  letter-spacing: 0.1em;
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
  margin: 8px 0 0;
  font-size: 10px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${(p) => (p.$error ? theme.danger : theme.seen)};
`;

const FriendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  margin-bottom: 4px;
`;

const Avatar = styled.img`
  width: 32px;
  height: 32px;
  border: 1px solid ${theme.border};
  display: block;
  flex-shrink: 0;
`;

const AvatarFallback = styled.div`
  width: 32px;
  height: 32px;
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
  font-size: 11px;
  font-weight: 700;
  color: ${theme.text};
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;

const FriendEmail = styled.div`
  font-size: 10px;
  color: ${theme.textMuted};
  letter-spacing: 0.04em;
`;

const ActionRow = styled.div`
  display: flex;
  gap: 4px;
`;

const SmallBtn = styled.button`
  padding: 4px 10px;
  border: 1px solid ${(p) => p.$borderColor || theme.border};
  background: ${(p) => p.$bg || 'transparent'};
  color: ${(p) => p.$color || theme.text};
  font-size: 9px;
  font-weight: 700;
  font-family: ${theme.font};
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition: opacity 0.1s;
  &:hover {
    opacity: 0.7;
  }
`;

const PendingBadge = styled.span`
  font-size: 9px;
  padding: 2px 8px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-weight: 700;
  background: ${theme.watchlistBg};
  color: ${theme.watchlist};
  border: 1px solid ${theme.watchlist};
`;

const Empty = styled.p`
  color: ${theme.textMuted};
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 0;
  line-height: 2;
`;

const InviteBox = styled.div`
  display: flex;
  gap: 0;
  align-items: stretch;
`;

const InviteLink = styled.div`
  flex: 1;
  padding: 10px 14px;
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-right: none;
  color: ${theme.textMuted};
  font-size: 11px;
  font-family: ${theme.font};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const CopyBtn = styled.button`
  padding: 10px 18px;
  border: 1px solid ${theme.border};
  background: transparent;
  color: ${theme.text};
  font-size: 10px;
  font-weight: 700;
  font-family: ${theme.font};
  letter-spacing: 0.1em;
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
      <PageTitle>Friends</PageTitle>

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
                $bg={theme.watchlistBg}
                $color={theme.watchlist}
                $borderColor={theme.watchlist}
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
