import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../theme';
import { useAuth } from '../contexts/AuthContext';

const Nav = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  padding-top: env(safe-area-inset-top);
  background: ${theme.bg};
  z-index: 100;
  @media (min-width: 600px) {
    padding-top: calc(env(safe-area-inset-top) + 16px);
  }
`;

const CollapsibleTop = styled.div`
  overflow: hidden;
  transition: max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  max-height: 52px;
  ${(p) => p.$collapsed && 'max-height: 0;'}
`;

const NavInner = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 8px;
  @media (min-width: 600px) {
    padding: 0 16px;
  }
`;

const TopRow = styled.div`
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
`;

const BottomRow = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 8px;
`;

const Logo = styled(Link)`
  font-size: 24px;
  font-weight: 400;
  font-family: ${theme.fontDisplay};
  color: ${theme.text};
  text-decoration: none;
  letter-spacing: 0.01em;
  text-transform: uppercase;
  span {
    color: ${theme.accent};
  }
`;

const NavLinks = styled.nav`
  display: flex;
  gap: 16px;
`;

const NavLink = styled(Link)`
  font-size: 12px;
  font-weight: 500;
  font-family: ${theme.font};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${(p) => (p.$active ? theme.text : theme.textDimmed)};
  text-decoration: none;
  border-bottom: 1px solid ${(p) => (p.$active ? theme.accent : 'transparent')};
  padding: 16px 0;
  transition: color 0.1s;
  &:hover {
    color: ${theme.text};
  }
`;

const Avatar = styled.img`
  width: 32px;
  height: 32px;
  border-radius: 16px;
  display: block;
  object-fit: cover;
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
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
`;

export default function Header() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const bottomRowRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  const isListsPage = location.pathname === '/lists';

  // Measure BottomRow height and expose it as a CSS custom property
  useLayoutEffect(() => {
    const measure = () => {
      if (!bottomRowRef.current) return;
      document.documentElement.style.setProperty(
        '--header-nav-height',
        `${bottomRowRef.current.offsetHeight}px`
      );
    };
    measure();
    document.fonts?.ready?.then?.(measure);
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Collapse the top bar when scrolled on the lists page
  useEffect(() => {
    if (!isListsPage) {
      setScrolled(false);
      return;
    }
    const handle = () => setScrolled(window.scrollY > 4);
    handle();
    window.addEventListener('scroll', handle, { passive: true });
    return () => window.removeEventListener('scroll', handle);
  }, [isListsPage]);

  const navItems = [
    { to: '/', label: 'Discover' },
    { to: '/lists', label: 'My Lists' },
    { to: '/friends', label: 'Friends' },
  ];

  return (
    <Nav>
      <NavInner>
        <CollapsibleTop $collapsed={scrolled}>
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
        </CollapsibleTop>
        <BottomRow ref={bottomRowRef}>
          <NavLinks>
            {navItems.map(({ to, label }) => {
              const active =
                to === '/'
                  ? location.pathname === '/' || location.pathname.startsWith('/genre') || location.pathname.startsWith('/studio')
                  : to === '/friends'
                    ? location.pathname.startsWith('/friends') || location.pathname.startsWith('/compare')
                    : location.pathname.startsWith(to);
              return (
                <NavLink key={to} to={to} $active={active}>
                  {label}
                </NavLink>
              );
            })}
          </NavLinks>
        </BottomRow>
      </NavInner>
    </Nav>
  );
}
