import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError, DEMO_PASSWORD, hasErrors, validateLogin } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { landingPath } from '../utils/routes.js';
import { AuthLayout } from '../components/auth/AuthLayout.jsx';
import { Button } from '../components/common/Button.jsx';
import { FormField, PasswordField } from '../components/common/FormField.jsx';
import { IconAlert } from '../components/common/Icons.jsx';

const INITIAL = { email: '', password: '' };
const FIELD_ORDER = ['email', 'password'];

const DEMOS = [
  { label: 'Professor', email: 'meera.deshmukh@joineazy.edu' },
  { label: 'Student · group leader', email: 'aarav.k@joineazy.edu' },
  { label: 'Student · no group', email: 'kabir.m@joineazy.edu' },
];

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm(INITIAL, validateLogin);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const fillDemo = (email) => {
    form.setValue('email', email);
    form.setValue('password', DEMO_PASSWORD);
    setFormError('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    form.touchAll();
    if (hasErrors(form.clientErrors)) {
      const first = FIELD_ORDER.find((f) => form.clientErrors[f]);
      document.getElementById(first)?.focus();
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const { user } = await login(form.values);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(landingPath(user.role, location.state?.from), { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        form.setServerErrors(err.fields || {});
        if (!err.fields || !Object.keys(err.fields).length) setFormError(err.message);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see your courses and assignments."
      footer={
        <>
          New to Joineazy?{' '}
          <Link to="/register" className="font-semibold text-zinc-900 dark:text-zinc-100 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {location.state?.from && !formError && (
          <p className="text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-3.5 py-2.5 text-zinc-600 dark:text-zinc-300">
            Please log in to continue.
          </p>
        )}
        {formError && (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-3 text-sm text-rose-700 dark:text-rose-300">
            <IconAlert className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}
        <FormField
          id="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@college.edu"
          value={form.values.email}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.errorFor('email')}
          disabled={submitting}
          autoFocus
        />
        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Your password"
          value={form.values.password}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.errorFor('password')}
          disabled={submitting}
        />
        <Button type="submit" loading={submitting} className="w-full">
          {submitting ? 'Logging in…' : 'Log in'}
        </Button>
      </form>

      <div className="mt-7 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Try a demo account
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DEMOS.map((d) => (
            <button
              key={d.email}
              type="button"
              onClick={() => fillDemo(d.email)}
              disabled={submitting}
              className="px-3 h-9 rounded-full text-xs font-medium border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:border-zinc-900 dark:hover:border-zinc-100 transition-colors disabled:opacity-60"
            >
              {d.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
          Fills the form. All demo accounts use password <code className="font-mono text-zinc-700 dark:text-zinc-200">{DEMO_PASSWORD}</code>.
        </p>
      </div>
    </AuthLayout>
  );
}
