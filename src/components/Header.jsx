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
  font-size: 22px;
  font-weight: 800;
  color: ${theme.accent};
  text-decoration: none;
  letter-spacing: -0.5px;
  flex-shrink: 0;
  span {
    color: ${theme.text};
  }
`;

const NavLinks = styled.nav`
  display: flex;
  gap: 4px;
  flex: 1;
`;

const NavLink = styled(Link)`
  padding: 6px 14px;
  border-radius: ${theme.radiusSm};
  color: ${(p) => (p.$active ? theme.text : theme.textMuted)};
  background: ${(p) => (p.$active ? theme.bgCard : 'transparent')};
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.15s, background 0.15s;
  &:hover {
    color: ${theme.text};
    background: ${theme.bgCard};
  }
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
`;

const Avatar = styled.img`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid ${theme.border};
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
  font-weight: 700;
  font-size: 13px;
`;

const LogoutBtn = styled.button`
  background: none;
  border: 1px solid ${theme.border};
  color: ${theme.textMuted};
  padding: 5px 12px;
  border-radius: ${theme.radiusSm};
  cursor: pointer;
  font-size: 13px;
  transition: color 0.15s, border-color 0.15s;
  &:hover {
    color: ${theme.text};
    border-color: ${theme.textMuted};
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
