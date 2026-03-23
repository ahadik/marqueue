import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { useAuth } from '../contexts/AuthContext';

const Nav = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: ${theme.bg};
  border-bottom: 1px solid ${theme.border};
  padding: 0 24px;
  z-index: 100;
`;

const TopRow = styled.div`
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const BottomRow = styled.div`
  height: 32px;
  display: flex;
  align-items: center;
  gap: 24px;
`;

const Logo = styled(Link)`
  font-size: 18px;
  font-weight: 700;
  font-family: rl-limo, monospace;
  color: ${theme.text};
  text-decoration: none;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  span {
    color: ${theme.accent};
  }
`;

const NavLinks = styled.nav`
  display: flex;
  gap: 24px;
`;

const NavLink = styled(Link)`
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${(p) => (p.$active ? theme.text : theme.textMuted)};
  text-decoration: none;
  border-bottom: 2px solid ${(p) => (p.$active ? theme.accent : 'transparent')};
  padding-bottom: 2px;
  transition: color 0.1s;
  &:hover {
    color: ${theme.text};
  }
`;

const Avatar = styled.img`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid ${theme.border};
  display: block;
  object-fit: cover;
`;

const AvatarFallback = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${theme.accent};
  color: ${theme.bg};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
`;

export default function Header() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Discover' },
    { to: '/lists', label: 'My Lists' },
    { to: '/friends', label: 'Friends' },
  ];

  return (
    <Nav>
      <TopRow>
        <Logo to="/">
          Mar<span>queue</span>
        </Logo>
        {user?.photoURL ? (
          <Avatar src={user.photoURL} alt={user.displayName} onClick={logout} style={{ cursor: 'pointer' }} />
        ) : (
          <AvatarFallback onClick={logout} style={{ cursor: 'pointer' }}>
            {user?.displayName?.[0]?.toUpperCase() || '?'}
          </AvatarFallback>
        )}
      </TopRow>
      <BottomRow>
        <NavLinks>
          {navItems.map(({ to, label }) => (
            <NavLink key={to} to={to} $active={location.pathname === to}>
              {label}
            </NavLink>
          ))}
        </NavLinks>
      </BottomRow>
    </Nav>
  );
}
