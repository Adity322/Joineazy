# Joineazy: Assignment & Review Dashboard

A responsive assignment-tracking dashboard for two roles, **Student** and **Professor (Admin)**, built with **React 18**, **Vite** and **Tailwind CSS**. There is no backend: all data lives in `localStorage` and survives a page refresh.

- **Live demo:** `https://joineazy-zeta.vercel.app`
- **Demo video:** `<ADD LOOM / DRIVE LINK HERE>`
- **Repository:** https://github.com/Adity322/Joineazy

---

## Table of Contents

1. [Features](#1-features)
2. [Demo Accounts](#2-demo-accounts)
3. [Setup Steps](#3-setup-steps)
4. [Folder Structure](#4-folder-structure)
5. [Component Architecture](#5-component-architecture)
6. [Data Model & Persistence](#6-data-model--persistence)
7. [Key Design Decisions](#7-key-design-decisions)
8. [Keyboard Shortcuts & Accessibility](#8-keyboard-shortcuts--accessibility)
9. [Evaluator Controls](#9-evaluator-controls-loading--error--empty-states)
10. [Testing](#10-testing)
11. [Known Limitations](#11-known-limitations)

---

## 1. Features

### Login & roles
- Landing page followed by a mock sign-in portal with separate **Student** and **Professor** tabs.
- Seeded accounts only: **2 professors and 5 students**. Any non-empty passcode is accepted (demo mode).
- Every user sees only their own data (see [Data isolation](#data-isolation)).
- Optional profile photo upload (cropped and resized in the browser, stored locally).
- Sign out, and quick account switching from the sidebar or the command palette.

### Student view
- Assignment list showing **title, description, due date, status and Drive link**.
- **Two-step submission confirmation**: `Yes, I have submitted` → `Confirm Final Submission` dialog → status becomes **Submitted**, with a timestamp and an optional note.
- **Overall progress indicator** (circular ring plus segmented bar, e.g. "3 of 5 submitted").
- Search, status filter, sort (by due date and others) and **overdue highlighting**.
- Split (master-detail) and compact list views on desktop; accordion on mobile.
- Deadlines calendar (December 2026) that links back into the assignment.

### Professor view
- **Create, edit, duplicate and delete** assignments, including the external **Drive link**.
- Assign to **all students or a selected subset**.
- Per assignment: every student's status (Submitted / Not Submitted), submission timestamp and note, plus a **class completion progress bar**.
- **Copy Pending Emails** helper for chasing late students.
- **Class Matrix**: a Student × Assignment grid with **CSV export**.
- Form validation for title, description, due date, https Drive URL and recipients.
- Professors see **only the assignments they created**.
- On desktop the detail panel is a single view with an **All / Submitted / Pending** segmented filter; on mobile it is a tabbed accordion (Overview / Submitted / Pending).

### General
- Fully responsive (mobile drawer navigation, accordions on small screens, sticky split panels on large ones).
- **Dark mode**, remembered across refreshes.
- **Activity Ledger**: role-scoped chronological audit trail (created, updated, deleted, submitted).
- Loading skeletons, a recoverable error state, empty states and toast feedback.
- Small animations (fade-in, progress transitions, shimmer skeletons).

---

## 2. Demo Accounts

Any passcode works (the field is pre-filled with `demo-2026`).

| Role | Name | Email |
|---|---|---|
| Professor | Dr. Meera Deshmukh | `meera.deshmukh@joineazy.edu` |
| Professor | Prof. Arvind Nair | `arvind.nair@joineazy.edu` |
| Student | Aarav Kulkarni | `aarav.k@joineazy.edu` |
| Student | Diya Menon | `diya.m@joineazy.edu` |
| Student | Rohan Chatterjee | `rohan.c@joineazy.edu` |
| Student | Sneha Verma | `sneha.v@joineazy.edu` |
| Student | Kabir Malhotra | `kabir.m@joineazy.edu` |

The portal also lists the seeded accounts, so you can pick one instead of typing an email. Seed data contains **7 assignments** (4 from Dr. Deshmukh, 3 from Prof. Nair) and a set of starting activity entries.

---

## 3. Setup Steps

**Prerequisites:** Node.js `>= 18` and npm `>= 9`.

```bash
# 1. Clone
git clone https://github.com/Adity322/Joineazy.git
cd Joineazy

# 2. Install dependencies
npm install

# 3. Start the dev server (http://localhost:5173)
npm run dev

# 4. Run unit tests
npm test

# 5. Production build, then preview it locally
npm run build
npm run preview
```

**Resetting data:** use *Controls → Reset to seed data* in the sidebar, or clear the `joineazy_dashboard_state_v1` key in DevTools.

**Deployment:** the app is a static Vite build (`dist/`), so it deploys on Vercel or Netlify with the defaults (build command `npm run build`, output directory `dist`).

---

## 4. Folder Structure

```text
Joineazy/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── public/
│   ├── login-hero.jpg                 # Sign-in page hero image
│   └── avatars/                       # Local default avatars (stu-1..5, prof-1..2)
└── src/
    ├── main.jsx                       # Bootstrap: <DashboardProvider><App /></DashboardProvider>
    ├── App.jsx                        # Auth gate + role-aware layout shell and view router
    ├── index.css                      # Tailwind layers, tabular-nums, animations
    ├── data/
    │   ├── seedData.js                # Users, assignments, activities, STORAGE_KEY, reference date
    │   └── defaultAvatars.js          # Maps seeded users to local avatar images
    ├── hooks/
    │   └── useLocalStorage.js         # Generic JSON-persisted state hook
    ├── context/
    │   └── DashboardContext.jsx       # Global state, selectors, CRUD, theme, auth, toasts
    ├── utils/
    │   ├── dateUtils.js               # Overdue detection, relative labels, calendar grid
    │   └── exportUtils.js             # CSV export (escaped cells) and clipboard helper
    ├── __tests__/
    │   └── dateUtils.test.js          # Vitest unit tests
    └── components/
        ├── auth/
        │   └── JoineazyPortal.jsx     # Landing page + role-tabbed mock sign-in
        ├── layout/
        │   ├── Sidebar.jsx            # Navigation, identity switcher, evaluator Controls
        │   ├── TopBar.jsx             # Breadcrumb, ⌘K trigger, theme toggle, "New Assignment"
        │   └── ProfileMenu.jsx        # Profile card, photo upload, sign out
        ├── common/
        │   ├── Icons.jsx              # Inline SVG icon set
        │   ├── Avatar.jsx             # Photo or initials avatar
        │   ├── CommandPalette.jsx     # ⌘K search, jump-to-assignment, account switching
        │   ├── ActivityLedger.jsx     # Role-scoped audit trail
        │   ├── SkeletonLoader.jsx     # Loading state
        │   ├── ErrorState.jsx         # Error state with retry
        │   └── ToastContainer.jsx     # Transient feedback toasts
        ├── student/
        │   ├── StudentWorkspace.jsx   # Progress, filters, sort, split/list views
        │   ├── StudentCalendar.jsx    # December 2026 deadline calendar
        │   └── SubmissionModal.jsx    # Two-step submission confirmation
        └── professor/
            ├── ProfessorWorkspace.jsx # Metrics, assignment list, roster detail panel
            ├── ClassMatrix.jsx        # Student × Assignment matrix + CSV export
            ├── AssignmentDrawer.jsx   # Create / edit slide-over with validation
            └── DeleteDialog.jsx       # Destructive-action confirmation
```

---

## 5. Component Architecture

```text
main.jsx
└── DashboardProvider            (state + actions, persisted to localStorage)
    └── App
        ├── JoineazyPortal       (when not authenticated)
        └── Shell (authenticated)
            ├── Sidebar
            ├── TopBar
            ├── <main> → one of:
            │     SkeletonLoader | ErrorState | ActivityLedger
            │     Student:   StudentWorkspace (+ SubmissionModal) | StudentCalendar
            │     Professor: ProfessorWorkspace | ClassMatrix
            ├── AssignmentDrawer (professor only)
            ├── CommandPalette
            └── ToastContainer
```

**State management.** A single `DashboardContext` owns the app state and exposes selectors and actions through the `useDashboard()` hook. Components stay presentational: they read derived data and call actions such as `submitAssignment`, `createAssignment`, `updateAssignment`, `duplicateAssignment` and `deleteAssignment`. UI-only state (search text, filters, open accordion, selected tab) stays local to each component with `useState`.

**Persistence.** `useLocalStorage` wraps `useState` and writes the whole state object to `localStorage` in an effect, falling back to seed data if nothing is stored or parsing fails.

**Routing.** There is no router library. `App.jsx` switches views from `activeNav` (`assignments`, `matrix`, `calendar`, `activity`) and the signed-in user's role.

**Student flow.** `StudentWorkspace` lists assignments with filter, sort and search. Clicking the submit action opens `SubmissionModal`, where step 1 (`Yes, I have submitted`) leads to step 2 (`Confirm Final Submission`). Only then is `submitAssignment` called, which records a timestamp and note and adds an activity entry.

**Professor flow.** `ProfessorWorkspace` is a master-detail view. The left list shows each assignment with a completion bar. The right panel (desktop) or accordion (mobile) shows the roster and the completion card. `AssignmentDrawer` handles create and edit, and `ClassMatrix` gives a cross-assignment view.

---

## 6. Data Model & Persistence

Everything is stored under one key, `joineazy_dashboard_state_v1`:

```js
{
  currentUserId: 'stu-1',
  isAuthenticated: true,
  theme: 'light' | 'dark',
  avatars: { [userId]: dataUrl },
  assignments: [{
    id, code, title, course, description,
    dueDate: 'YYYY-MM-DD',
    driveLink,
    createdBy: 'prof-1',          // owning professor
    createdAt,
    assignedTo: ['stu-1', ...],   // recipients
    priority,
    submissions: { [studentId]: { submittedAt, note } }
  }],
  activities: [{ id, type, actorId, assignmentId, assignmentCode, summary, timestamp }]
}
```

A student's status for an assignment is **derived**: a student is "Submitted" when `submissions[studentId]` exists. It is never stored as a separate flag, so counts and progress bars cannot drift out of sync.

### Data isolation

Isolation is enforced in the context, not in individual screens. `visibleAssignments` returns:

- for a **professor**: assignments where `createdBy === currentUser.id`;
- for a **student**: assignments where `assignedTo` includes `currentUser.id`.

`visibleActivities` is filtered the same way. Mutations are guarded as well: only a professor can create, edit or delete, only the owner can modify or delete an assignment, and only a student can submit.

---

## 7. Key Design Decisions

1. **Derived status over stored status.** Submitted/pending is computed from the `submissions` map, which keeps progress rings, bars, metrics and the matrix consistent everywhere.
2. **Authorisation in one place.** Role scoping lives in the context selectors and action guards, so a new screen cannot accidentally leak another user's data.
3. **Two-step confirmation for submissions.** Students upload to Drive outside the app, so the app only records their confirmation. The extra dialog prevents accidental status changes.
4. **Different detail layouts for desktop and mobile.** Desktop shows one scannable panel with a segmented All / Submitted / Pending filter. Mobile uses an accordion with tabs, which fits narrow screens better. Both reuse the same roster row component.
5. **Fixed reference date.** "Today" is anchored to `2026-12-18` (`REFERENCE_DATE_ISO` in `seedData.js`) so overdue labels, relative due dates and the calendar are deterministic and match the seeded data for reviewers. Switching to the real clock is a one-line change in `getReferenceDate()`.
6. **No router, no UI library, no icon package.** The app has few views, so a nav state is enough. Inline SVG icons and Tailwind utilities keep the dependency list to React plus build tooling.
7. **Restrained visual language.** A warm paper (`#F7F7F5`) and deep obsidian (`#0B0B0C`) palette, hairline borders, `Inter` plus `JetBrains Mono`, and `tabular-nums` so numbers and dates align cleanly. Dark mode uses Tailwind's `class` strategy.
8. **Client-side image handling.** Profile photos are centre-cropped and resized on a canvas to a small JPEG before being stored, which keeps `localStorage` usage low.
9. **Evaluator controls built in.** Loading, error and empty states are easy to trigger from the UI, so they can be reviewed without editing code.

---

## 8. Keyboard Shortcuts & Accessibility

| Shortcut | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Open the command palette (jump to an assignment, switch account, create) |
| `↑` / `↓` + `Enter` | Navigate and select inside the palette |
| `J` / `K` | Move through assignments in the student list |
| `Esc` | Close dialogs, drawers, menus and the palette |
| `Enter` / `Space` | Activate focusable list rows |

Interactive rows use `role="button"` with `tabIndex`, expandable rows expose `aria-expanded`, filter controls and icon-only buttons carry `aria-label`s, and tab-style controls use `role="tablist"` / `role="tab"` with `aria-selected`.

---

## 9. Evaluator Controls (Loading / Error / Empty states)

The **Controls** popover at the bottom of the sidebar lets you:

- preview the **loading** skeleton (about 1.2 s);
- trigger the **error** state and use **Retry** to recover;
- toggle the **empty** state preview;
- **reset** all data back to the seeds (theme, sign-in state and profile photos are preserved).

Switching accounts also shows a short loading transition.

---

## 10. Testing

```bash
npm test
```

Vitest unit tests in `src/__tests__/dateUtils.test.js` cover overdue detection, relative due-date labels and the December 2026 calendar grid.

---

## 11. Known Limitations

- **Mock authentication only.** The sign-in checks an email against the seeded users and accepts any passcode. There is no real security.
- **Single-browser data.** `localStorage` is per browser, so a student's submission is visible to a professor only in the same browser profile. A real deployment would need an API.
- **Submissions are self-reported.** The app does not verify that a file was actually uploaded to the Drive folder.
- **Fixed demo date** (see decision 5) and a December 2026 calendar view.
- **Plain JavaScript** (JSX), not TypeScript.