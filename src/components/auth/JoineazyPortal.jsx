import React, { useState, useEffect, useMemo } from 'react';
const SEEDED_USERS = [
  {
    id: 'prof-1',
    name: 'Dr. Meera Deshmukh',
    role: 'admin',
    email: 'meera.deshmukh@joineazy.edu',
    department: 'Computer Science',
    initials: 'MD',
    title: 'Associate Professor',
  },
  {
    id: 'prof-2',
    name: 'Prof. Arvind Nair',
    role: 'admin',
    email: 'arvind.nair@joineazy.edu',
    department: 'Systems & Software',
    initials: 'AN',
    title: 'Professor',
  },
  {
    id: 'stu-1',
    name: 'Aarav Kulkarni',
    role: 'student',
    email: 'aarav.k@joineazy.edu',
    rollNo: 'CS24B012',
    initials: 'AK',
    semester: 'Sem V',
  },
  {
    id: 'stu-2',
    name: 'Diya Menon',
    role: 'student',
    email: 'diya.m@joineazy.edu',
    rollNo: 'CS24B019',
    initials: 'DM',
    semester: 'Sem V',
  },
  {
    id: 'stu-3',
    name: 'Rohan Chatterjee',
    role: 'student',
    email: 'rohan.c@joineazy.edu',
    rollNo: 'CS24B027',
    initials: 'RC',
    semester: 'Sem V',
  },
  {
    id: 'stu-4',
    name: 'Sneha Verma',
    role: 'student',
    email: 'sneha.v@joineazy.edu',
    rollNo: 'CS24B034',
    initials: 'SV',
    semester: 'Sem V',
  },
  {
    id: 'stu-5',
    name: 'Kabir Malhotra',
    role: 'student',
    email: 'kabir.m@joineazy.edu',
    rollNo: 'CS24B041',
    initials: 'KM',
    semester: 'Sem V',
  },
];
function IconSun({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function IconMoon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function IconArrowRight({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function IconArrowLeft({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function IconMenu({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function IconX({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IconCheck({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconCheckCircle({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function IconEye({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconEyeOff({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function IconAlert({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function IconSpinner({ className = 'w-4 h-4' }) {
  return (
    <svg className={`${className} animate-spin`} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v2.5A5.5 5.5 0 0 0 6.5 12H4z" />
    </svg>
  );
}
const LIFECYCLE_LEDGER = [
  {
    step: '01',
    title: 'Publish Brief',
    detail: 'Scope to entire cohort or individual students with a Drive link.',
  },
  {
    step: '02',
    title: 'External Turn-In',
    detail: 'Students upload deliverables directly to the designated Drive folder.',
  },
  {
    step: '03',
    title: 'Two-Step Verify',
    detail: 'Explicit confirmation modal records timestamp and optional note.',
  },
  {
    step: '04',
    title: 'Roster Audit',
    detail: 'Faculty track real-time completion rates and export CSV ledgers.',
  },
];

const SPEC_STRIP = [
  {
    metric: '02',
    title: 'Faculty & Student Roles',
    detail: 'Strict per-user data isolation',
  },
  {
    metric: '2-Step',
    title: 'Verified Confirmation',
    detail: 'Eliminates accidental turn-ins',
  },
  {
    metric: '⌘K',
    title: 'Keyboard First',
    detail: 'Instant navigation and account switching',
  },
  {
    metric: '100%',
    title: 'Local Persistence',
    detail: 'State survives refreshes without backend setup',
  },
];

const PROFESSOR_CAPABILITIES = [
  'Create, edit, duplicate, and archive assignments with validated Drive submission links.',
  'Target an entire semester cohort or hand-pick individual students per deliverable.',
  'Inspect per-student submission status, timestamps, and attached notes in real time.',
  'Export RFC-4180 CSV completion matrices and copy pending-student emails in one click.',
];

const STUDENT_CAPABILITIES = [
  'View only coursework assigned to your roll number with clear overdue and due-soon states.',
  'Launch external Google Drive submission folders directly from each assignment brief.',
  'Complete two-step submission verification with an immutable timestamped receipt.',
  'Track overall semester progress and browse upcoming deadlines on a structured calendar.',
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    label: 'Publish',
    body: 'Faculty author a structured brief, attach the destination Google Drive folder, set a deadline, and define exact student recipients.',
  },
  {
    num: '02',
    label: 'Confirm',
    body: 'Students upload their files to Drive, then complete a two-step verification dialog that prevents accidental status toggles.',
  },
  {
    num: '03',
    label: 'Review',
    body: 'Submission timestamps appear immediately in the professor workbench, class matrix, and chronological activity ledger.',
  },
];
function BrandMark({ showTag = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <span className="w-7 h-7 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center font-mono text-xs font-semibold tracking-tight shrink-0">
        JE
      </span>
      <span className="text-[14px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        Joineazy
      </span>
      {showTag && (
        <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#F1F1EE] dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
          Academic
        </span>
      )}
    </div>
  );
}
export function JoineazyPortal({
  onLogin,
  initialView = 'home',
  theme: controlledTheme,
  onToggleTheme,
}) {
  const [internalTheme, setInternalTheme] = useState('light');
  const activeTheme = controlledTheme || internalTheme;

  const handleToggleTheme = () => {
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      setInternalTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    }
  };

  useEffect(() => {
    if (!controlledTheme && typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', internalTheme === 'dark');
    }
  }, [internalTheme, controlledTheme]);
  const [view, setView] = useState(initialView);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loginRole, setLoginRole] = useState('student'); 
  const [email, setEmail] = useState('aarav.k@joineazy.edu');
  const [passcode, setPasscode] = useState('demo-2026');
  const [showPasscode, setShowPasscode] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authenticatedUser, setAuthenticatedUser] = useState(null);

  const professors = useMemo(
    () => SEEDED_USERS.filter((u) => u.role === 'admin'),
    []
  );
  const students = useMemo(
    () => SEEDED_USERS.filter((u) => u.role === 'student'),
    []
  );

  const activeDirectory = loginRole === 'admin' ? professors : students;

  const navigateToLogin = (role = 'student') => {
    setLoginRole(role);
    const defaultUser = role === 'admin' ? professors[0] : students[0];
    setEmail(defaultUser.email);
    setEmailError('');
    setMobileNavOpen(false);
    setView('login');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSwitchLoginRole = (role) => {
    setLoginRole(role);
    const defaultUser = role === 'admin' ? professors[0] : students[0];
    setEmail(defaultUser.email);
    setEmailError('');
  };

  const completeSignIn = (user) => {
    setIsSubmitting(true);
    setEmailError('');
    setTimeout(() => {
      setIsSubmitting(false);
      if (onLogin) {
        onLogin(user);
      } else {
        setAuthenticatedUser(user);
      }
    }, 260);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setEmailError('Enter an institutional email address.');
      return;
    }
    if (!passcode.trim()) {
      setEmailError('Enter any demo passcode to continue.');
      return;
    }

    const matched = SEEDED_USERS.find((u) => u.email.toLowerCase() === normalized);
    if (!matched) {
      setEmailError('Unrecognized institutional email. Select a seeded account below.');
      return;
    }
    if (matched.role !== loginRole) {
      const targetTab = matched.role === 'admin' ? 'Professor Portal' : 'Student Portal';
      setEmailError(`This email belongs to the ${targetTab}. Switch tabs or select an account below.`);
      return;
    }

    completeSignIn(matched);
  };
  if (authenticatedUser) {
    const isProf = authenticatedUser.role === 'admin';
    return (
      <div className={activeTheme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#0B0B0C] text-zinc-900 dark:text-zinc-100 font-sans antialiased flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-[#F1F1EE] dark:bg-[#18181B] flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <IconCheckCircle className="w-4 h-4" />
                <span className="font-mono text-[11px] uppercase tracking-wider font-medium">
                  Authenticated Session Ready
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label="Toggle theme"
                className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#121214] text-zinc-600 dark:text-zinc-300"
              >
                {activeTheme === 'dark' ? <IconSun className="w-3.5 h-3.5" /> : <IconMoon className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center gap-3.5">
                <span className="w-11 h-11 rounded-lg bg-[#F1F1EE] dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100 shrink-0">
                  {authenticatedUser.initials}
                </span>
                <div className="min-w-0">
                  <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
                    {authenticatedUser.name}
                  </h1>
                  <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 truncate">
                    {authenticatedUser.email}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#F7F7F5] dark:bg-[#0B0B0C] divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
                <div className="px-3.5 py-2.5 flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">Role</span>
                  <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                    {isProf ? 'Professor (Admin)' : 'Student'}
                  </span>
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {isProf ? 'Department' : 'Roll Number'}
                  </span>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {isProf ? authenticatedUser.department : authenticatedUser.rollNo}
                  </span>
                </div>
                <div className="px-3.5 py-2.5 flex items-start justify-between gap-4">
                  <span className="text-zinc-500 dark:text-zinc-400 shrink-0">Data Scope</span>
                  <span className="text-right text-zinc-700 dark:text-zinc-300">
                    {isProf
                      ? 'Isolated to assignments authored by this faculty account'
                      : 'Isolated to coursework assigned to this student'}
                  </span>
                </div>
              </div>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Pass an <code className="font-mono text-zinc-800 dark:text-zinc-200">onLogin(user)</code> prop
                from <code className="font-mono text-zinc-800 dark:text-zinc-200">App.jsx</code> to mount the
                dashboard immediately upon sign-in.
              </p>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthenticatedUser(null);
                    setView('login');
                  }}
                  className="flex-1 h-9 px-3.5 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors"
                >
                  Switch Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthenticatedUser(null);
                    setView('home');
                  }}
                  className="flex-1 h-9 px-3.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-zinc-900 dark:text-zinc-100 text-xs font-medium hover:bg-[#F1F1EE] dark:hover:bg-[#18181B] transition-colors"
                >
                  Return to Homepage
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (view === 'login') {
    return (
      <div className={activeTheme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F7F7F5] dark:bg-[#0B0B0C] text-zinc-900 dark:text-zinc-100 font-sans antialiased">
          <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 bg-[#F1F1EE] dark:bg-[#121214] border-r border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setView('home')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 rounded"
              >
                <IconArrowLeft className="w-3.5 h-3.5" />
                <span>Back to homepage</span>
              </button>
              <BrandMark />
            </div>

            <div className="space-y-8 my-12">
              <div className="space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Institutional Access
                </div>
                <h1 className="text-3xl font-semibold tracking-tight leading-[1.12] text-zinc-900 dark:text-zinc-100">
                  Sign in to your academic workspace.
                </h1>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Every account operates in strict isolation: students see only coursework assigned
                  to their roll number, while professors manage only the briefs they authored.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0C] divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
                <div className="px-4 py-3 flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">Environment</span>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100">
                    Local Persistence
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">Seeded Directory</span>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100 tabular-nums">
                    2 Faculty · 5 Students
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">Auth Mode</span>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100">
                    Mock Institutional SSO
                  </span>
                </div>
              </div>
            </div>

            <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              Joineazy Academic Review · Sem V
            </div>
          </aside>
          <main className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setView('home')}
                className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                <IconArrowLeft className="w-3.5 h-3.5" />
                <span>Homepage</span>
              </button>
              <div className="hidden lg:block" />
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label={`Switch to ${activeTheme === 'dark' ? 'light' : 'dark'} mode`}
                className="h-8 w-8 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700 flex items-center justify-center transition-colors"
              >
                {activeTheme === 'dark' ? <IconSun className="w-4 h-4" /> : <IconMoon className="w-4 h-4" />}
              </button>
            </div>
            <div className="w-full max-w-md mx-auto my-8 space-y-6">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  Sign in to Joineazy
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Enter a seeded institutional email or pick a profile below.
                </p>
              </div>
              <div
                className="grid grid-cols-2 p-1 rounded-lg bg-[#F1F1EE] dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800"
                role="tablist"
                aria-label="Portal Role"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginRole === 'student'}
                  onClick={() => handleSwitchLoginRole('student')}
                  className={`py-2 rounded-md text-xs font-medium transition-colors ${
                    loginRole === 'student'
                      ? 'bg-white dark:bg-[#121214] text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  Student Portal
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginRole === 'admin'}
                  onClick={() => handleSwitchLoginRole('admin')}
                  className={`py-2 rounded-md text-xs font-medium transition-colors ${
                    loginRole === 'admin'
                      ? 'bg-white dark:bg-[#121214] text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  Professor Portal
                </button>
              </div>
              <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="portal-email"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Institutional Email
                  </label>
                  <input
                    id="portal-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder={
                      loginRole === 'admin'
                        ? 'meera.deshmukh@joineazy.edu'
                        : 'aarav.k@joineazy.edu'
                    }
                    className="w-full h-10 px-3 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] font-mono text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-300 transition-colors"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="portal-passcode"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Access Passcode
                    </label>
                    <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                      Demo mode — any passcode accepted
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      id="portal-passcode"
                      type={showPasscode ? 'text' : 'password'}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      className="w-full h-10 pl-3 pr-10 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] font-mono text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-300 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((prev) => !prev)}
                      aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      {showPasscode ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {emailError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-md border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-400"
                  >
                    <IconAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{emailError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-10 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100"
                >
                  {isSubmitting ? (
                    <>
                      <IconSpinner className="w-3.5 h-3.5" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign in</span>
                      <IconArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
                <span className="shrink-0 mx-3 font-mono text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  OR SELECT A SEEDED ACCOUNT
                </span>
                <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
              </div>
              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] divide-y divide-zinc-200 dark:divide-zinc-800 overflow-hidden">
                {activeDirectory.map((user) => {
                  const isCurrentEmail = email.trim().toLowerCase() === user.email.toLowerCase();
                  return (
                    <button
                      key={user.id}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        setEmail(user.email);
                        completeSignIn(user);
                      }}
                      className={`group w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                        isCurrentEmail
                          ? 'bg-[#F1F1EE] dark:bg-[#18181B]'
                          : 'hover:bg-[#F7F7F5] dark:hover:bg-[#18181B]/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-md bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-mono text-[11px] font-semibold text-zinc-800 dark:text-zinc-200 shrink-0">
                          {user.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                            {user.name}
                          </div>
                          <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            {user.email}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 bg-[#F7F7F5] dark:bg-[#0B0B0C] text-zinc-600 dark:text-zinc-400 tabular-nums">
                          {user.role === 'admin' ? user.department : user.rollNo}
                        </span>
                        <IconArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:hidden text-center font-mono text-[11px] text-zinc-400">
              Joineazy Academic Review · Sem V
            </div>
            <div className="hidden lg:block" />
          </main>
        </div>
      </div>
    );
  }
  return (
    <div className={activeTheme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#0B0B0C] text-zinc-900 dark:text-zinc-100 font-sans antialiased selection:bg-zinc-900 selection:text-white dark:selection:bg-zinc-100 dark:selection:text-zinc-900">
        <header className="sticky top-0 z-30 h-16 bg-[#F7F7F5]/95 dark:bg-[#0B0B0C]/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
            <a href="#" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 rounded-md">
              <BrandMark showTag />
            </a>

            <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-500 dark:text-zinc-400" aria-label="Primary">
              <a href="#workflow" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                Workflow
              </a>
              <a href="#roles" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                Roles
              </a>
              <a href="#standards" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                Standards
              </a>
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label={`Switch to ${activeTheme === 'dark' ? 'light' : 'dark'} mode`}
                className="h-9 w-9 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700 flex items-center justify-center transition-colors"
              >
                {activeTheme === 'dark' ? <IconSun className="w-4 h-4" /> : <IconMoon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => navigateToLogin('student')}
                className="hidden sm:inline-flex h-9 px-3.5 rounded-md text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-[#F1F1EE] dark:hover:bg-[#18181B] items-center transition-colors"
              >
                Sign in
              </button>

              <button
                type="button"
                onClick={() => navigateToLogin('student')}
                className="hidden sm:inline-flex h-9 px-4 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white items-center gap-1.5 transition-colors"
              >
                <span>Open Portal</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileNavOpen}
                className="md:hidden h-9 w-9 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-zinc-700 dark:text-zinc-300 flex items-center justify-center"
              >
                {mobileNavOpen ? <IconX className="w-4 h-4" /> : <IconMenu className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {mobileNavOpen && (
            <div className="md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] px-4 py-4 space-y-3">
              <div className="flex flex-col space-y-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                <a href="#workflow" onClick={() => setMobileNavOpen(false)} className="py-1.5">
                  Workflow
                </a>
                <a href="#roles" onClick={() => setMobileNavOpen(false)} className="py-1.5">
                  Roles
                </a>
                <a href="#standards" onClick={() => setMobileNavOpen(false)} className="py-1.5">
                  Standards
                </a>
              </div>
              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigateToLogin('student')}
                  className="h-9 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-zinc-100"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => navigateToLogin('admin')}
                  className="h-9 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium"
                >
                  Open Portal
                </button>
              </div>
            </div>
          )}
        </header>

        <main>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-14 sm:pt-20 sm:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-7 space-y-6">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  FALL 2026 · COURSEWORK INFRASTRUCTURE
                </div>

                <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-zinc-900 dark:text-zinc-100">
                  Coursework tracking built for clarity, not inbox clutter.
                </h1>

                <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-2xl">
                  Joineazy connects faculty assignment briefs, external Google Drive turn-ins, and
                  two-step verified student submissions inside one structured workspace. Every
                  deadline, receipt, and class completion rate stays strictly scoped to your role.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigateToLogin('student')}
                    className="h-10 px-5 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs sm:text-sm font-medium inline-flex items-center gap-2 hover:bg-zinc-800 dark:hover:bg-white transition-colors"
                  >
                    <span>Sign in to your account</span>
                    <IconArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateToLogin('admin')}
                    className="h-10 px-5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm font-medium hover:bg-[#F1F1EE] dark:hover:bg-[#18181B] transition-colors"
                  >
                    Sign in as Professor
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] overflow-hidden">
                  <div className="px-5 py-3 bg-[#F1F1EE] dark:bg-[#18181B] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                      System Specification Ledger
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                      4-STAGE LIFECYCLE
                    </span>
                  </div>

                  <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {LIFECYCLE_LEDGER.map((item) => (
                      <div key={item.step} className="px-5 py-4 flex items-start gap-4">
                        <span className="font-mono text-xs font-semibold text-zinc-400 dark:text-zinc-500 tabular-nums pt-0.5">
                          {item.step}
                        </span>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {item.title}
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                            {item.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#121214] divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 dark:divide-zinc-800 overflow-hidden">
              {SPEC_STRIP.map((item) => (
                <div key={item.title} className="p-5">
                  <div className="font-mono text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {item.metric}
                  </div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 mt-2">
                    {item.title}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {item.detail}
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section
            id="roles"
            className="border-t border-zinc-200 dark:border-zinc-800 scroll-mt-16"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
              <div className="max-w-2xl mb-10">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Role Architecture
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mt-1.5">
                  Two dedicated workspaces, strictly isolated.
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#121214] divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 dark:divide-zinc-800 overflow-hidden">
                <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Role 01 · Admin
                      </span>
                      <span className="font-mono text-[11px] text-zinc-400">2 Seeded Faculty</span>
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                      For Professors (Faculty)
                    </h3>
                    <ul className="space-y-3 pt-2">
                      {PROFESSOR_CAPABILITIES.map((cap) => (
                        <li key={cap} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                          <IconCheck className="w-4 h-4 text-zinc-900 dark:text-zinc-100 shrink-0 mt-0.5" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => navigateToLogin('admin')}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:opacity-75 transition-opacity"
                    >
                      <span>Professor Sign In</span>
                      <IconArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Students */}
                <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Role 02 · Cohort
                      </span>
                      <span className="font-mono text-[11px] text-zinc-400">5 Seeded Students</span>
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                      For Students
                    </h3>
                    <ul className="space-y-3 pt-2">
                      {STUDENT_CAPABILITIES.map((cap) => (
                        <li key={cap} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                          <IconCheck className="w-4 h-4 text-zinc-900 dark:text-zinc-100 shrink-0 mt-0.5" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => navigateToLogin('student')}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:opacity-75 transition-opacity"
                    >
                      <span>Student Sign In</span>
                      <IconArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5. Three-Step Verification Workflow (#workflow) */}
          <section
            id="workflow"
            className="border-t border-zinc-200 dark:border-zinc-800 bg-[#F1F1EE] dark:bg-[#121214] scroll-mt-16"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
              <div className="max-w-2xl mb-10">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Operational Model
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mt-1.5">
                  Three steps from brief to verified receipt.
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#0B0B0C] divide-y md:divide-y-0 md:divide-x divide-zinc-200 dark:divide-zinc-800 overflow-hidden">
                {WORKFLOW_STEPS.map((item) => (
                  <div key={item.num} className="p-6 space-y-3">
                    <div className="font-mono text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {item.num} / {item.label}
                    </div>
                    <p className="text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 6. Minimal Pre-Footer Callout (#standards) */}
          <section
            id="standards"
            className="border-t border-zinc-200 dark:border-zinc-800 scroll-mt-16"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Seeded Institutional Directory
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  Sign in with any of the 7 seeded academic identities.
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                  No account registration required. Switch seamlessly between 2 professors and 5
                  students with full localStorage persistence.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigateToLogin('student')}
                  className="h-10 px-5 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs sm:text-sm font-medium inline-flex items-center gap-2 hover:bg-zinc-800 dark:hover:bg-white transition-colors"
                >
                  <span>Open Login Portal</span>
                  <IconArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>
        </main>

        {/* Quiet Structured Footer */}
        <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              <BrandMark />
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <span className="font-mono text-[11px]">Academic Term · December 2026</span>
            </div>

            <div className="flex items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              <a href="#" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                Homepage
              </a>
              <button
                type="button"
                onClick={() => navigateToLogin('student')}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
              >
                Student Login
              </button>
              <button
                type="button"
                onClick={() => navigateToLogin('admin')}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
              >
                Professor Login
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default JoineazyPortal;