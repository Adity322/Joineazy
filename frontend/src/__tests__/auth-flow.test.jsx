// @vitest-environment jsdom
import React from 'react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../App.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { DEMO_PASSWORD, getCurrentSession, resetDb, setLatency } from '../api/index.js';

const mount = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>
  );

const login = async (user, email, password = DEMO_PASSWORD) => {
  await user.type(screen.getByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Log in' }));
};

beforeEach(() => {
  setLatency(0);
  resetDb();
});
afterEach(cleanup);

describe('login flow', () => {
  it('redirects logged-out visitors from a protected page to login', async () => {
    mount('/student');
    expect(await screen.findByText('Welcome back')).toBeTruthy();
    expect(screen.getByText('Please log in to continue.')).toBeTruthy();
  });

  it('shows validation errors without calling the API', async () => {
    const user = userEvent.setup();
    mount('/login');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Email is required.')).toBeTruthy();
    expect(screen.getByText('Password is required.')).toBeTruthy();
    expect(getCurrentSession()).toBeNull();
  });

  it('shows a clear error for wrong credentials', async () => {
    const user = userEvent.setup();
    mount('/login');
    await login(user, 'aarav.k@joineazy.edu', 'WrongPass1');
    expect(await screen.findByText('Incorrect email or password.')).toBeTruthy();
    expect(getCurrentSession()).toBeNull();
  });

  it('sends a student to the student dashboard with their courses', async () => {
    const user = userEvent.setup();
    mount('/login');
    await login(user, 'aarav.k@joineazy.edu');
    expect(await screen.findByText('Your courses this semester')).toBeTruthy();
    expect(await screen.findByRole('heading', { name: 'Distributed Systems' })).toBeTruthy();
    expect(getCurrentSession().user.role).toBe('student');
  });

  it('sends a professor to the professor dashboard and keeps them out of /student', async () => {
    const user = userEvent.setup();
    mount('/login');
    await login(user, 'meera.deshmukh@joineazy.edu');
    expect(await screen.findByText('Courses you teach')).toBeTruthy();
    cleanup();
    mount('/student'); // restored session, wrong role
    expect(await screen.findByText('Courses you teach')).toBeTruthy();
  });

  it('logs out, clears the token and protects the page again', async () => {
    const user = userEvent.setup();
    mount('/login');
    await login(user, 'diya.m@joineazy.edu');
    await screen.findByText('Your courses this semester');
    await user.click(screen.getByRole('button', { name: /Diya Menon/ }));
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByText('Welcome back')).toBeTruthy();
    expect(getCurrentSession()).toBeNull();
    cleanup();
    mount('/student');
    expect(await screen.findByText('Welcome back')).toBeTruthy();
  });

  it('fills the form from a demo chip', async () => {
    const user = userEvent.setup();
    mount('/login');
    await user.click(screen.getByRole('button', { name: 'Student · no group' }));
    expect(screen.getByLabelText('Email').value).toBe('kabir.m@joineazy.edu');
    expect(screen.getByLabelText('Password').value).toBe(DEMO_PASSWORD);
  });
});

describe('register flow', () => {
  it('requires a role and validates every field', async () => {
    const user = userEvent.setup();
    mount('/register');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Choose whether you are a student or a professor.')).toBeTruthy();
    expect(screen.getByText(/Enter your full name/)).toBeTruthy();
    expect(screen.getByText('Email is required.')).toBeTruthy();
    expect(screen.getByText('Password is required.')).toBeTruthy();
  });

  it('flags a password mismatch', async () => {
    const user = userEvent.setup();
    mount('/register');
    await user.type(screen.getByLabelText('Password'), 'Passw0rdX');
    await user.type(screen.getByLabelText('Confirm password'), 'Different1');
    await user.tab();
    expect(await screen.findByText('Passwords do not match.')).toBeTruthy();
  });

  it('registers a professor and lands on the professor dashboard', async () => {
    const user = userEvent.setup();
    mount('/register');
    await user.click(screen.getByRole('radio', { name: /Professor/ }));
    await user.type(screen.getByLabelText('Full name'), 'Dr. Test Person');
    await user.type(screen.getByLabelText('Email'), 'test.prof@joineazy.edu');
    await user.type(screen.getByLabelText('Password'), 'Passw0rdX');
    await user.type(screen.getByLabelText('Confirm password'), 'Passw0rdX');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Courses you teach')).toBeTruthy();
    expect(getCurrentSession().user.role).toBe('professor');
  });

  it('shows the server error on the email field for a duplicate account', async () => {
    const user = userEvent.setup();
    mount('/register');
    await user.click(screen.getByRole('radio', { name: /Student/ }));
    await user.type(screen.getByLabelText('Full name'), 'Copy Cat');
    await user.type(screen.getByLabelText('Email'), 'aarav.k@joineazy.edu');
    await user.type(screen.getByLabelText('Password'), 'Passw0rdX');
    await user.type(screen.getByLabelText('Confirm password'), 'Passw0rdX');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(screen.getByText(/already registered/)).toBeTruthy());
    expect(getCurrentSession()).toBeNull();
  });
});
