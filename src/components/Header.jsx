import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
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
  will-change: transform;
  @media (min-width: 600px) {
    padding-top: calc(env(safe-area-inset-top) + 16px);
  }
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

const ProfileWrapper = styled.div`
  position: relative;
`;

const ProfileMenu = styled(motion.div)`
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: ${theme.bgCard};
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 4px;
  min-width: 140px;
  z-index: 110;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  transform-origin: top right;
`;

const MenuItem = styled.button`
  width: 100%;
  background: none;
  border: none;
  color: ${theme.text};
  font-family: ${theme.font};
  font-size: 13px;
  padding: 10px 12px;
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background 0.1s;
  &:hover {
    background: ${theme.bgCardHover};
  }
`;

const TOP_ROW_HEIGHT = 52;

export default function Header() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const bottomRowRef = useRef(null);
  const navRef = useRef(null);
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const isListsPage = location.pathname === '/lists' || location.pathname.startsWith('/compare');

  const toggleMenu = useCallback(() => setMenuOpen((o) => !o), []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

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

  // Scroll-linked collapse: translate the nav up by scroll amount, clamped to TopRow height
  useEffect(() => {
    if (!isListsPage) {
      if (navRef.current) navRef.current.style.transform = '';
      return;
    }
    const handle = () => {
      const offset = Math.min(window.scrollY, TOP_ROW_HEIGHT);
      if (navRef.current) {
        navRef.current.style.transform = `translateY(${-offset}px)`;
      }
    };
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
    <Nav ref={navRef}>
      <NavInner>
        <TopRow>
          <Logo to="/">
            Mar<span>queue</span>
          </Logo>
          <ProfileWrapper ref={menuRef}>
            {user?.photoURL ? (
              <Avatar src={user.photoURL} alt={user.displayName} onClick={toggleMenu} style={{ cursor: 'pointer' }} />
            ) : (
              <AvatarFallback onClick={toggleMenu} style={{ cursor: 'pointer' }}>
                {user?.displayName?.[0]?.toUpperCase() || '?'}
              </AvatarFallback>
            )}
            <AnimatePresence>
              {menuOpen && (
                <ProfileMenu
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.15 }}
                >
                  <MenuItem onClick={() => { setMenuOpen(false); logout(); }}>
                    <i className="fa-solid fa-arrow-right-from-bracket" style={{ fontSize: 13 }} />
                    Log Out
                  </MenuItem>
                </ProfileMenu>
              )}
            </AnimatePresence>
          </ProfileWrapper>
        </TopRow>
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
