import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import { JoineazyPortal } from '../components/auth/JoineazyPortal.jsx';

export function LandingPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  // A signed-in visitor who picks "sign in" is forwarded to their dashboard by the login route.
  return <JoineazyPortal theme={theme} onToggleTheme={toggleTheme} onSignIn={() => navigate('/login')} onRegister={() => navigate('/register')} />;
}
