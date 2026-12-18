# Joineazy — Assignment & Review Dashboard

A responsive, editorial-grade Student & Professor assignment management dashboard built with **React.js** and **Tailwind CSS**, featuring role-scoped data isolation, two-step submission confirmation, a class completion matrix with CSV export, keyboard navigation (`⌘K`, `J`/`K`), and full `localStorage` persistence.

---

## 1. Setup Steps

### Prerequisites
- Node.js `>= 18.x`
- npm `>= 9.x`

### Local Development
```bash
# 1. Install dependencies
npm install

# 2. Start the Vite development server
npm run dev

# 3. Run unit tests (Vitest)
npm test

# 4. Build for production
npm run build
```

---

## 2. Folder Structure

```text
joineazy-dashboard/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx                       # Application bootstrap with DashboardProvider
    ├── App.jsx                        # Role-aware layout shell and view router
    ├── index.css                      # Tailwind base layers, tabular-nums & animations
    ├── data/
    │   └── seedData.js                # 2 Professors, 5 Students, 7 Assignments & Activity Logs
    ├── hooks/
    │   └── useLocalStorage.js         # Generic JSON localStorage persistence hook
    ├── context/
    │   └── DashboardContext.jsx       # State management, per-user isolation, CRUD & theme
    ├── utils/
    │   ├── dateUtils.js               # Overdue detection, relative labels & calendar math
    │   └── exportUtils.js             # RFC-4180 CSV exporter & clipboard helpers
    ├── __tests__/
    │   └── dateUtils.test.js          # Vitest unit tests for deadline & calendar utilities
    └── components/
        ├── layout/
        │   ├── Sidebar.jsx            # Navigation, identity switcher & UI state simulator
        │   └── TopBar.jsx             # Breadcrumb, ⌘K trigger, theme toggle & primary CTA
        ├── common/
        │   ├── Icons.jsx              # Crisp 16px stroke SVG icons
        │   ├── CommandPalette.jsx     # ⌘K fuzzy search & quick account switcher
        │   ├── ActivityLedger.jsx     # Role-scoped chronological audit trail
        │   ├── SkeletonLoader.jsx     # Shimmer skeleton loading state
        │   ├── ErrorState.jsx         # Recoverable error boundary fallback
        │   └── ToastContainer.jsx     # Transient feedback toasts
        ├── student/
        │   ├── StudentWorkspace.jsx   # Progress ring, filters, split/list views & J/K nav
        │   ├── StudentCalendar.jsx    # Interactive December 2026 deadlines calendar
        │   └── SubmissionModal.jsx    # Two-step submission verification dialog
        └── professor/
            ├── ProfessorWorkspace.jsx # Master-detail assignment & student roster tracker
            ├── ClassMatrix.jsx        # Student × Assignment matrix with CSV export
            ├── AssignmentDrawer.jsx   # Create/Edit slide-over with URL & recipient validation
            └── DeleteDialog.jsx       # Destructive action confirmation modal
```

---

## 3. Component Architecture

- **State & Isolation (`DashboardContext` + `useLocalStorage`):** All mutations (creating, editing, duplicating, deleting assignments, or confirming student submissions) flow through `DashboardContext` and persist atomically under `joineazy_dashboard_state_v1`. Derived selectors (`visibleAssignments`, `visibleActivities`) enforce strict data isolation: students only receive assignments where `assignedTo` includes their `id`, and professors only see assignments where `createdBy === currentUser.id`.
- **Student Flow (`StudentWorkspace` → `SubmissionModal`):** Students inspect progress via a circular SVG ring and segmented bar, filter by status/search/sort, toggle between Master-Detail and Compact List modes, and confirm external Drive uploads through a two-step verification modal (`Yes, I have submitted` → `Confirm Final Submission`) that records a timestamped receipt and optional note.
- **Professor Flow (`ProfessorWorkspace` + `ClassMatrix` + `AssignmentDrawer`):** Professors manage assignments in a split workbench showing inline completion bars, per-student turn-in status, a 1-click **Copy Pending Emails** helper, and a dedicated **Class Matrix** with CSV export.

---

## 4. Key Design Decisions

1. **Restrained Editorial Productivity UI:** Avoids noisy gradients and oversized cards in favor of warm paper (`#F7F7F5`) / deep obsidian (`#0B0B0C`) canvases, 1px hairline borders, `Inter` + `JetBrains Mono`, and `tabular-nums` alignment so status and dates scan effortlessly.
2. **Keyboard-First Affordances:** Global `⌘K` / `Ctrl+K` command palette for switching roles or jumping to any assignment, plus `J`/`K` selection navigation and `Esc` dismissal on all dialogs/drawers.
3. **Evaluator Controls Built In:** The sidebar footer includes a `Controls` popover to immediately preview Loading, Error, and Empty states or reset `localStorage` back to seeded data without manual DevTools editing.
4. **Zero-Bloat Dependencies:** Custom inline SVG icons and pure utility modules keep bundle size minimal and eliminate third-party runtime issues.
# Joineazy
