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
    expect(await screen.findByText('Raft Log Replication')).toBeTruthy();
    expect(screen.getByText('3 / 5 students submitted')).toBeTruthy();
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
    await screen.findByText('Raft Log Replication');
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

    expect(await screen.findByText('Consistent Hashing Lab')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Assignment created.')).toBeTruthy();
  });

  it('edits an assignment, and locks the type once students have submitted', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs301');
    await user.click(await screen.findByRole('button', { name: 'Edit Paxos vs Raft Essay' }));
    let dialog = await screen.findByRole('dialog', { name: 'Edit assignment' });
    const title = within(dialog).getByLabelText('Title');
    expect(title.value).toBe('Paxos vs Raft Essay');
    expect(within(dialog).getByRole('radio', { name: /Group/ }).disabled).toBe(false);
    await user.clear(title);
    await user.type(title, 'Paxos vs Raft Essay v2');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('Paxos vs Raft Essay v2')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Edit Raft Log Replication' }));
    dialog = await screen.findByRole('dialog', { name: 'Edit assignment' });
    expect(within(dialog).getByRole('radio', { name: /Group/ }).disabled).toBe(true);
    expect(within(dialog).getByText('Locked because students have already submitted.')).toBeTruthy();
  });

  it('asks for confirmation before deleting', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs301');
    await user.click(await screen.findByRole('button', { name: 'Delete Paxos vs Raft Essay' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete assignment?' });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.getByText('Paxos vs Raft Essay')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Delete Paxos vs Raft Essay' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.queryByText('Paxos vs Raft Essay')).toBeNull());
    expect(screen.getByText('Raft Log Replication')).toBeTruthy();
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

  it('drills down into who has and has not submitted (individual)', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs301');
    await user.click(await screen.findByRole('button', { name: 'View submissions for Raft Log Replication' }));
    const panel = await screen.findByRole('dialog', { name: 'Submissions' });
    expect(await within(panel).findByText(/of 5 students submitted/)).toBeTruthy();
    expect(within(panel).getByText('Aarav Kulkarni')).toBeTruthy();
    expect(within(panel).getByText('Sneha Verma')).toBeTruthy();
    expect(within(panel).getByText('Late')).toBeTruthy();

    await user.click(within(panel).getByRole('tab', { name: 'Pending (2)' }));
    expect(within(panel).getByText('Kabir Malhotra')).toBeTruthy();
    expect(within(panel).getByText('Rohan Chatterjee')).toBeTruthy();
    expect(within(panel).getAllByText('Overdue')).toHaveLength(2);
  });

  it('counts groups for group assignments and lists students without a group', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs312');
    expect(await screen.findByText('1 / 2 groups submitted')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'View submissions for Sprint Planning & Backlog Report' }));
    const panel = await screen.findByRole('dialog', { name: 'Submissions' });
    expect(await within(panel).findByText('Team Orbit')).toBeTruthy();
    expect(within(panel).getByText(/Acknowledged by Aarav Kulkarni/)).toBeTruthy();
    expect(within(panel).getByText('Students without a group (1)')).toBeTruthy();
    expect(within(panel).getByText('Kabir Malhotra')).toBeTruthy();
    await user.click(within(panel).getByRole('tab', { name: 'Pending (1)' }));
    expect(within(panel).getByText('Byte Brigade')).toBeTruthy();
  });

  it('filters by search text, status and shows a clear-filters empty state', async () => {
    const user = userEvent.setup();
    await loginAs(PROF);
    mount('/professor/courses/crs-cs301');
    await screen.findByText('Raft Log Replication');
    await user.type(screen.getByLabelText('Search assignments'), 'lsm');
    expect(screen.queryByText('Raft Log Replication')).toBeNull();
    expect(screen.getByText('LSM-Tree Compaction Analysis')).toBeTruthy();
    await user.clear(screen.getByLabelText('Search assignments'));

    await user.selectOptions(screen.getByLabelText('Filter by status'), 'past');
    expect(screen.getByText('Raft Log Replication')).toBeTruthy();
    expect(screen.queryByText('LSM-Tree Compaction Analysis')).toBeNull();

    await user.selectOptions(screen.getByLabelText('Filter by submission type'), 'group');
    expect(await screen.findByText('No assignments match your filters')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByText('LSM-Tree Compaction Analysis')).toBeTruthy();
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
