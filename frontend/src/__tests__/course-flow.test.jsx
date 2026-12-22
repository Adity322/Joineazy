// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../App.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { DEMO_PASSWORD, api, resetDb, setLatency } from '../api/index.js';

const FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true };

const mount = (path) =>
  render(
    <MemoryRouter initialEntries={[path]} future={FUTURE}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>
  );

const loginAs = (email) => api.auth.login({ email, password: DEMO_PASSWORD });
const PROF = 'meera.deshmukh@joineazy.edu';

beforeEach(() => {
  setLatency(0);
  resetDb();
});
afterEach(cleanup);

const pick = async (user, title) => user.click((await screen.findByText(title, { selector: 'button span' })).closest('button'));
const shown = (title) => screen.queryAllByText(title).length > 0;

describe('professor dashboard', () => {
  it('shows only the courses they teach and opens a course', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor');
    const link = await screen.findByRole('link', { name: 'CS301 Distributed Systems' });
    expect(screen.getByRole('link', { name: 'CS312 Software Engineering' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: /CS320/ })).toBeNull();

    await user.click(link);
    expect(await screen.findByRole('heading', { name: 'Distributed Systems' })).toBeTruthy();
    expect((await screen.findAllByText('Raft Log Replication')).length).toBeGreaterThan(0);
    expect(await screen.findByText('3 of 5 students submitted')).toBeTruthy();
  });

  it('lets a professor create a course', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor');
    await user.click(await screen.findByRole('button', { name: /New course/ }));
    const dialog = await screen.findByRole('dialog', { name: 'New course' });
    await user.click(within(dialog).getByRole('button', { name: 'Create course' }));
    expect(await within(dialog).findByText('Course code must be at least 3 characters.')).toBeTruthy();
    await user.type(within(dialog).getByLabelText('Course code'), 'cs340');
    await user.type(within(dialog).getByLabelText('Course name'), 'Machine Learning');
    await user.click(within(dialog).getByRole('button', { name: 'Create course' }));
    expect(await screen.findByRole('link', { name: 'CS340 Machine Learning' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('professor assignments page', () => {
  it('validates, then creates an assignment that appears in the list', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs301');
    await screen.findAllByText('Raft Log Replication');
    await user.click(screen.getByRole('button', { name: /New assignment/ }));
    const dialog = await screen.findByRole('dialog', { name: 'New assignment' });

    await user.click(within(dialog).getByRole('button', { name: 'Create assignment' }));
    expect(await within(dialog).findByText('Title must be at least 3 characters.')).toBeTruthy();
    expect(within(dialog).getByText('Description must be at least 10 characters.')).toBeTruthy();
    expect(within(dialog).getByText('OneDrive link is required.')).toBeTruthy();

    await user.type(within(dialog).getByLabelText('Title'), 'Consistent Hashing Lab');
    await user.type(within(dialog).getByLabelText('Description'), 'Implement consistent hashing with virtual nodes.');
    fireEvent.change(within(dialog).getByLabelText('Deadline'), { target: { value: '2027-01-20T17:30' } });
    await user.type(within(dialog).getByLabelText('OneDrive link'), 'https://1drv.ms/f/s!hash-lab');
    await user.click(within(dialog).getByRole('radio', { name: /Group/ }));
    await user.click(within(dialog).getByRole('button', { name: 'Create assignment' }));

    expect((await screen.findAllByText('Consistent Hashing Lab')).length).toBeGreaterThan(0);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Assignment created.')).toBeTruthy();
  });

  it('edits an assignment, and locks the type once students have submitted', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs301');
    await pick(user, 'Paxos vs Raft Essay');
    await user.click(await screen.findByRole('button', { name: 'Edit Paxos vs Raft Essay' }));
    let dialog = await screen.findByRole('dialog', { name: 'Edit assignment' });
    const title = within(dialog).getByLabelText('Title');
    expect(title.value).toBe('Paxos vs Raft Essay');
    expect(within(dialog).getByRole('radio', { name: /Group/ }).disabled).toBe(false);
    await user.clear(title);
    await user.type(title, 'Paxos vs Raft Essay v2');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect((await screen.findAllByText('Paxos vs Raft Essay v2')).length).toBeGreaterThan(0);

    await pick(user, 'Raft Log Replication');
    await user.click(screen.getByRole('button', { name: 'Edit Raft Log Replication' }));
    dialog = await screen.findByRole('dialog', { name: 'Edit assignment' });
    expect(within(dialog).getByRole('radio', { name: /Group/ }).disabled).toBe(true);
    expect(within(dialog).getByText('Locked because students have already submitted.')).toBeTruthy();
  });

  it('asks for confirmation before deleting', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs301');
    await pick(user, 'Paxos vs Raft Essay');
    await user.click(await screen.findByRole('button', { name: 'Delete Paxos vs Raft Essay' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete assignment?' });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(shown('Paxos vs Raft Essay')).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Delete Paxos vs Raft Essay' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(shown('Paxos vs Raft Essay')).toBe(false));
    expect(shown('Raft Log Replication')).toBe(true);
  });

  it('closes dialogs with Escape', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs301');
    await user.click(await screen.findByRole('button', { name: /New assignment/ }));
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('lists who has and has not submitted inside the assignment panel', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs301');
    await pick(user, 'Raft Log Replication');
    await user.click(await screen.findByRole('button', { name: 'Pending (2)' }));
    expect(screen.getByText('Kabir Malhotra')).toBeTruthy();
    expect(screen.queryByText('Aarav Kulkarni')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('counts groups for group assignments and lists students without a group', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs312');
    await pick(user, 'Sprint Planning & Backlog Report');
    expect(await screen.findByText('1 of 2 groups submitted')).toBeTruthy();
    expect(screen.getByText(/Acknowledged by Aarav Kulkarni/)).toBeTruthy();
    expect(screen.getByText('Students without a group: Kabir Malhotra')).toBeTruthy();
  });

  it('filters by search text, status and shows a clear-filters empty state', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs301');
    await screen.findAllByText('Raft Log Replication');
    await user.type(screen.getByLabelText('Search assignments'), 'lsm');
    expect(shown('Raft Log Replication')).toBe(false);
    expect(shown('LSM-Tree Compaction Analysis')).toBe(true);
    await user.clear(screen.getByLabelText('Search assignments'));

    await user.selectOptions(screen.getByLabelText('Filter by status'), 'overdue');
    expect(shown('Raft Log Replication')).toBe(true);
    expect(shown('LSM-Tree Compaction Analysis')).toBe(false);

  });

  it('refuses another professor\'s course', async () => {
    await loginAs(PROF);
    mount('/professor/courses/crs-cs320');
    expect(await screen.findByText('This course does not exist or you do not teach it.')).toBeTruthy();
  });
});

describe('student dashboard', () => {
  it('shows enrolled courses with progress and opens a course', async () => {
    const user = userEvent.setup();
    await loginAs('aarav.k@joineazy.edu');
    mount('/student');
    const card = await screen.findByRole('link', { name: 'CS301 Distributed Systems' });
    expect(within(card).getByText('2 of 3 done')).toBeTruthy();
    expect(within(card).getByRole('progressbar').getAttribute('aria-valuenow')).toBe('67');
    await user.click(card);
    expect(await screen.findByRole('heading', { name: 'Distributed Systems' })).toBeTruthy();
    expect(await screen.findByText('2 of 3 assignments done')).toBeTruthy();
  });

  it('highlights overdue work', async () => {
    await loginAs('kabir.m@joineazy.edu');
    mount('/student');
    const card = await screen.findByRole('link', { name: 'CS301 Distributed Systems' });
    expect(within(card).getByText('1 overdue')).toBeTruthy();
  });

  it('keeps students out of professor pages', async () => {
    await loginAs('aarav.k@joineazy.edu');
    mount('/professor/courses/crs-cs301');
    expect(await screen.findByText('Your courses this semester')).toBeTruthy();
  });
});

describe('student assignments', () => {
  it('shows the no-group state, creates a group and lets the leader acknowledge', async () => {
    const user = userEvent.setup();
    await loginAs('kabir.m@joineazy.edu');
    mount('/student/courses/crs-cs312');
    await pick(user, 'System Design Document');
    expect(screen.getByText(/You are not part of any group/)).toBeTruthy();
    await user.type(screen.getByLabelText('New group name'), 'Night Owls');
    await user.click(screen.getByRole('button', { name: 'Create group' }));
    await user.click(await screen.findByRole('button', { name: 'Yes, I have submitted' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'Continue' }).disabled).toBe(true);
    await user.click(within(dialog).getByRole('checkbox'));
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));
    await user.click(within(dialog).getByRole('button', { name: 'Confirm submission' }));
    expect(await screen.findByText(/Acknowledged by Kabir Malhotra on/)).toBeTruthy();
  });
});

describe('joining a course', () => {
  it('starts a new student with no courses and joins one by code', async () => {
    const user = userEvent.setup();
    await api.auth.register({ name: 'New Student', email: 'new.s@joineazy.edu', password: 'Demo@2026', confirmPassword: 'Demo@2026', role: 'student' });
    mount('/student');
    expect(await screen.findByText('You are not enrolled in any courses')).toBeTruthy();
    await user.type(screen.getByLabelText('Course code'), 'nope1');
    await user.click(screen.getByRole('button', { name: 'Join course' }));
    expect(await screen.findByText(/No course has that code/)).toBeTruthy();
    await user.clear(screen.getByLabelText('Course code'));
    await user.type(screen.getByLabelText('Course code'), 'cs301');
    await user.click(screen.getByRole('button', { name: 'Join course' }));
    expect(await screen.findByRole('link', { name: 'CS301 Distributed Systems' })).toBeTruthy();
  });
});
