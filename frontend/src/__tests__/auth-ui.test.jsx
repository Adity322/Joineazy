import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { passwordScore } from '../components/common/FormField.jsx';
import { homePathFor, landingPath } from '../utils/routes.js';
import { resetDb } from '../api/index.js';

const renderAt = (url) =>
  renderToString(
    <StaticRouter location={url}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </StaticRouter>
  );

beforeEach(() => resetDb());

describe('auth screens render', () => {
  it('login page shows the form and demo accounts', () => {
    const html = renderAt('/login');
    expect(html).toContain('Welcome back');
    expect(html).toContain('Email');
    expect(html).toContain('Try a demo account');
    expect(html).toContain('Demo@2026');
  });

  it('register page offers both roles and all fields', () => {
    const html = renderAt('/register');
    expect(html).toContain('Create your account');
    expect(html).toContain('Student');
    expect(html).toContain('Professor');
    expect(html).toContain('Confirm password');
  });

  it('unknown routes show the 404 page', () => {
    expect(renderAt('/nope')).toContain('404');
  });
});

describe('routing helpers', () => {
  it('sends each role to its own dashboard', () => {
    expect(homePathFor('professor')).toBe('/professor');
    expect(homePathFor('student')).toBe('/student');
  });

  it('only honours a return path inside the role area', () => {
    expect(landingPath('student', '/student/courses/1')).toBe('/student/courses/1');
    expect(landingPath('student', '/professor/courses/1')).toBe('/student');
    expect(landingPath('professor', undefined)).toBe('/professor');
    expect(landingPath('student', '/studentx')).toBe('/student');
  });
});

describe('password strength', () => {
  it('scores passwords from too short to strong', () => {
    expect(passwordScore('abc1')).toBe(0);
    expect(passwordScore('abcdefgh')).toBe(1);
    expect(passwordScore('Abcdefg1')).toBeGreaterThanOrEqual(3);
    expect(passwordScore('Abcdefg1!xyz')).toBe(4);
  });
});
