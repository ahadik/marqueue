import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { MovieListProvider } from './contexts/MovieListContext';
import { FriendSignalsProvider } from './contexts/FriendSignalsContext';
import Header from './components/Header';
import Login from './pages/Login';
import Home from './pages/Home';
import MyLists from './pages/MyLists';
import Friends from './pages/Friends';
import Compare from './pages/Compare';
import Genre from './pages/Genre';
import Studio from './pages/Studio';
import AddFriend from './pages/AddFriend';

function PrivateLayout({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <>
      <Header />
      {children}
    </>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/"
        element={
          <PrivateLayout>
            <Home />
          </PrivateLayout>
        }
      />
      <Route
        path="/lists"
        element={
          <PrivateLayout>
            <MyLists />
          </PrivateLayout>
        }
      />
      <Route
        path="/friends"
        element={
          <PrivateLayout>
            <Friends />
          </PrivateLayout>
        }
      />
      <Route
        path="/compare/:friendId"
        element={
          <PrivateLayout>
            <Compare />
          </PrivateLayout>
        }
      />
      <Route
        path="/genre/:genreId"
        element={
          <PrivateLayout>
            <Genre />
          </PrivateLayout>
        }
      />
      <Route
        path="/studio/:companyId"
        element={
          <PrivateLayout>
            <Studio />
          </PrivateLayout>
        }
      />
      <Route path="/add/:uid" element={<AddFriend />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MovieListProvider>
          <FriendSignalsProvider>
            <AppRoutes />
          </FriendSignalsProvider>
        </MovieListProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
