# Joineazy: Student, Group & Assignment Management

A responsive, role-based assignment app for **professors** and **students**, built with React 18, React Router, Tailwind CSS and Vite. It runs on a mock API backed by `localStorage`.

- **Live demo:** [Website](https://joineazy-zeta.vercel.app)
- **Demo video:** [Demo video](https://drive.google.com/file/d/1GrAMbg_faPqcvkgytkGQeBxQsh7lPxfb/view?usp=sharing)

## Demo logins

Password for every account: `Demo@2026`

| Role | Name | Email |
|---|---|---|
| Professor | Dr. Meera Deshmukh | meera.deshmukh@joineazy.edu |
| Professor | Prof. Arvind Nair | arvind.nair@joineazy.edu |
| Student (leads Team Orbit) | Aarav Kulkarni | aarav.k@joineazy.edu |
| Student (in Team Orbit) | Diya Menon | diya.m@joineazy.edu |
| Student (leads Byte Brigade) | Rohan Chatterjee | rohan.c@joineazy.edu |
| Student (in Byte Brigade) | Sneha Verma | sneha.v@joineazy.edu |
| Student (no group) | Kabir Malhotra | kabir.m@joineazy.edu |

You can also register a new student or professor. New students join a course with its code, for example `CS312`.

## Setup

Requires Node.js 18 or later.

```bash
git clone https://github.com/Adity322/Joineazy.git
cd Joineazy/frontend
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest and React Testing Library
npm run build    # output in frontend/dist
```

On Vercel, set **Root Directory** to `frontend`.

## Features

**Authentication**
- Login and register with validation and clear error messages
- Role chosen at registration, with a separate dashboard for each role
- Simulated JWT session that expires after 2 hours, protected routes and logout

**Professor**
- Course dashboard, with course creation and deletion
- Create, edit and delete assignments (title, description, deadline, OneDrive link, Individual or Group)
- Submission counts, progress bar and a list of who has and has not submitted, with CSV export
- All groups in a course, with members and leader
- Class matrix and activity pages

**Student**
- Enrolled courses with progress, and joining a course by code
- Two-step acknowledgement with a timestamp
- Create or join a group (up to 5 members) and view all groups
- Deadlines and activity pages

**Group submission rules**
- Only the leader can acknowledge.
- Every member then sees "Acknowledged by [Leader] on [date and time]".
- A student without a group is prompted to create or join one.

## Design choices

- **Mock API as a separate layer (`src/api`).** Components call async functions with latency and HTTP-style errors, so a real backend can replace it without rewriting the UI.
- **Permissions checked in the API, not only in the UI.** Ownership, enrolment, role and group leadership are verified on each request.
- **Derived status.** Pending, submitted and overdue are calculated from acknowledgements and deadlines, so counts stay consistent.
- **Layout by screen size.** Desktop shows the assignment list beside its details. Phones and tablets open details under the tapped assignment.
- **Feedback everywhere.** Toasts, skeleton loaders, empty and error states, confirmation dialogs and overdue highlighting.
- **Restrained visual style** with neutral surfaces, monospace figures and dark mode.

## Component structure

```text
App (routes)
├── LandingPage, LoginPage, RegisterPage
└── ProtectedRoute → AppShell (sidebar, top bar)
    ├── CoursesDashboard → MetricCard, CourseCard, JoinCourse, CourseFormDialog
    ├── ProfessorCoursePage → CourseWorkspace, Roster, GroupPanel, AssignmentFormDialog
    ├── StudentCoursePage → ProgressCard, CourseWorkspace, SubmitDialog, GroupPanel
    └── OverviewPage (class matrix, deadlines, activity)
```

## File structure

```text
frontend/
├── public/
│   ├── avatars/
│   │   ├── prof-1.jpg
│   │   ├── prof-2.jpg
│   │   ├── stu-1.jpg
│   │   ├── stu-2.jpg
│   │   ├── stu-3.jpg
│   │   ├── stu-4.jpg
│   │   └── stu-5.jpg
│   ├── _redirects
│   └── login-hero.jpg
├── src/
│   ├── __tests__/
│   │   ├── api.test.js
│   │   ├── auth-flow.test.jsx
│   │   ├── auth-ui.test.jsx
│   │   ├── course-flow.test.jsx
│   │   ├── dateUtils.test.js
│   │   └── dates.test.js
│   ├── api/
│   │   ├── assignments.js
│   │   ├── auth.js
│   │   ├── courses.js
│   │   ├── crypto.js
│   │   ├── db.js
│   │   ├── groups.js
│   │   ├── index.js
│   │   ├── seed.js
│   │   ├── selectors.js
│   │   ├── session.js
│   │   ├── status.js
│   │   ├── token.js
│   │   └── validators.js
│   ├── components/
│   │   ├── auth/
│   │   │   ├── AuthLayout.jsx
│   │   │   ├── JoineazyPortal.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── common/
│   │   │   ├── ActivityLedger.jsx
│   │   │   ├── Avatar.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Button.jsx
│   │   │   ├── CommandPalette.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorState.jsx
│   │   │   ├── FormField.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── Logo.jsx
│   │   │   ├── MetricCard.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── ProgressBar.jsx
│   │   │   ├── SkeletonLoader.jsx
│   │   │   ├── ThemeToggle.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── courses/
│   │   │   ├── CourseCard.jsx
│   │   │   ├── CourseFormDialog.jsx
│   │   │   ├── CourseWorkspace.jsx
│   │   │   ├── GroupPanel.jsx
│   │   │   ├── JoinCourse.jsx
│   │   │   └── courseTheme.js
│   │   ├── layout/
│   │   │   ├── AppShell.jsx
│   │   │   ├── CourseSidebar.jsx
│   │   │   ├── ProfileMenu.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── TopBar.jsx
│   │   ├── professor/
│   │   │   ├── AssignmentCard.jsx
│   │   │   ├── AssignmentDrawer.jsx
│   │   │   ├── AssignmentFormDialog.jsx
│   │   │   ├── ClassMatrix.jsx
│   │   │   ├── DeleteDialog.jsx
│   │   │   ├── ProfessorWorkspace.jsx
│   │   │   └── Roster.jsx
│   │   └── student/
│   │       ├── ProgressCard.jsx
│   │       ├── StudentCalendar.jsx
│   │       ├── StudentWorkspace.jsx
│   │       ├── SubmissionModal.jsx
│   │       └── SubmitDialog.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   ├── DashboardContext.jsx
│   │   ├── ThemeContext.jsx
│   │   └── ToastContext.jsx
│   ├── data/
│   │   ├── defaultAvatars.js
│   │   └── seedData.js
│   ├── hooks/
│   │   ├── useAsync.js
│   │   ├── useForm.js
│   │   ├── useLocalStorage.js
│   │   └── useMediaQuery.js
│   ├── pages/
│   │   ├── CoursesDashboard.jsx
│   │   ├── LandingPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── OverviewPage.jsx
│   │   ├── ProfessorCoursePage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── StudentCoursePage.jsx
│   ├── utils/
│   │   ├── dateUtils.js
│   │   ├── dates.js
│   │   ├── exportUtils.js
│   │   ├── routes.js
│   │   └── text.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
└── vite.config.js
```


## Screenshots

![Professor dashboard](screenshots/professor.png)
![Student dashboard](screenshots/Student.png)
![Group acknowledgement](screenshots/not_in_group.png)
![Tracking](screenshots/tracking.png)