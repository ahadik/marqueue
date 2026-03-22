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
  height: ${theme.headerHeight};
  background: ${theme.bg};
  border-bottom: 1px solid ${theme.border};
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 32px;
  z-index: 100;
`;

const Logo = styled(Link)`
  font-size: 12px;
  font-weight: 700;
  color: ${theme.text};
  text-decoration: none;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  flex-shrink: 0;
  span {
    color: ${theme.accent};
  }
`;

const NavLinks = styled.nav`
  display: flex;
  gap: 24px;
  flex: 1;
`;

const NavLink = styled(Link)`
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${(p) => (p.$active ? theme.text : theme.textMuted)};
  text-decoration: none;
  border-bottom: 1px solid ${(p) => (p.$active ? theme.text : 'transparent')};
  padding-bottom: 1px;
  transition: color 0.1s;
  &:hover {
    color: ${theme.text};
  }
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
`;

const Avatar = styled.img`
  width: 24px;
  height: 24px;
  border: 1px solid ${theme.border};
  display: block;
`;

const AvatarFallback = styled.div`
  width: 24px;
  height: 24px;
  background: ${theme.accent};
  color: ${theme.bg};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
`;

const LogoutBtn = styled.button`
  background: none;
  border: 1px solid ${theme.border};
  color: ${theme.text};
  padding: 4px 10px;
  font-size: 10px;
  font-weight: 700;
  font-family: ${theme.font};
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.1s, color 0.1s;
  &:hover {
    background: ${theme.text};
    color: ${theme.bg};
  }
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
      <Logo to="/">
        Mar<span>queue</span>
      </Logo>
      <NavLinks>
        {navItems.map(({ to, label }) => (
          <NavLink key={to} to={to} $active={location.pathname === to}>
            {label}
          </NavLink>
        ))}
      </NavLinks>
      <UserSection>
        {user?.photoURL ? (
          <Avatar src={user.photoURL} alt={user.displayName} />
        ) : (
          <AvatarFallback>
            {user?.displayName?.[0]?.toUpperCase() || '?'}
          </AvatarFallback>
        )}
        <LogoutBtn onClick={logout}>Sign out</LogoutBtn>
      </UserSection>
    </Nav>
  );
}
