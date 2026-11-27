import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import StudioShell from './components/StudioShell';
import authService from './services/authService';
import './App.css';

export default function App() {
  const [user, setUser] = useState(() => authService.getCurrentUser());

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage user={user} />} />
        <Route
          path="/login"
          element={
            !user ? (
              <Login onLogin={handleLogin} initialMode="login" />
            ) : (
              <Navigate to="/resistance" replace />
            )
          }
        />
        <Route
          path="/register"
          element={
            !user ? (
              <Login onLogin={handleLogin} initialMode="register" />
            ) : (
              <Navigate to="/resistance" replace />
            )
          }
        />
        <Route
          path="/*"
          element={
            user ? (
              <StudioShell
                user={user}
                onUserUpdated={setUser}
                onLogout={handleLogout}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
