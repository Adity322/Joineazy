import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError, hasErrors, validateRegister } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { homePathFor } from '../utils/routes.js';
import { AuthLayout } from '../components/auth/AuthLayout.jsx';
import { Button } from '../components/common/Button.jsx';
import { FormField, PasswordField, PasswordStrength } from '../components/common/FormField.jsx';
import { IconAlert, IconBook, IconGrid } from '../components/common/Icons.jsx';

const INITIAL = { name: '', email: '', password: '', confirmPassword: '', role: '' };
const FIELD_ORDER = ['role', 'name', 'email', 'password', 'confirmPassword'];

const ROLE_OPTIONS = [
  { value: 'student', label: 'Student', desc: 'Join courses, form groups and submit work.', Icon: IconBook },
  { value: 'professor', label: 'Professor', desc: 'Set assignments and track submissions.', Icon: IconGrid },
];

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const form = useForm(INITIAL, validateRegister);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const roleError = form.errorFor('role');

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    form.touchAll();
    if (hasErrors(form.clientErrors)) {
      const first = FIELD_ORDER.find((f) => form.clientErrors[f]);
      document.getElementById(first === 'role' ? 'role-student' : first)?.focus();
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const { user } = await register(form.values);
      toast.success(`Account created. Welcome, ${user.name.split(' ')[0]}!`);
      navigate(homePathFor(user.role), { replace: true });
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
      title="Create your account"
      subtitle="Pick your role, then you are straight into your dashboard."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-zinc-900 dark:text-zinc-100 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {formError && (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-3 text-sm text-rose-700 dark:text-rose-300">
            <IconAlert className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <fieldset disabled={submitting}>
          <legend className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mb-1.5">I am a</legend>
          <div role="radiogroup" aria-label="Role" aria-invalid={roleError ? true : undefined} className="grid grid-cols-2 gap-3">
            {ROLE_OPTIONS.map(({ value, label, desc, Icon }) => {
              const selected = form.values.role === value;
              return (
                <button
                  key={value}
                  id={`role-${value}`}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => form.setValue('role', value)}
                  onBlur={() => form.handleBlur({ target: { name: 'role' } })}
                  className={`text-left rounded-xl border p-3.5 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 dark:focus-visible:ring-zinc-100/40 ${
                    selected
                      ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm'
                      : roleError
                      ? 'border-rose-500 bg-white dark:bg-zinc-900/60 hover:border-zinc-900 dark:hover:border-zinc-100'
                      : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/60 hover:border-zinc-900 dark:hover:border-zinc-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <p className="mt-2 text-sm font-semibold">{label}</p>
                  <p className={`mt-0.5 text-xs leading-snug ${selected ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-500 dark:text-zinc-400'}`}>{desc}</p>
                </button>
              );
            })}
          </div>
          {roleError && (
            <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-600 dark:text-rose-400">
              <IconAlert className="w-3.5 h-3.5 mt-px shrink-0" />
              <span>{roleError}</span>
            </p>
          )}
        </fieldset>

        <FormField
          id="name"
          label="Full name"
          autoComplete="name"
          placeholder="Aditya Kumar Singh"
          value={form.values.name}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.errorFor('name')}
          disabled={submitting}
        />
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
        />
        <div>
          <PasswordField
            id="password"
            label="Password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            hint="Use at least 8 characters with a letter and a number."
            value={form.values.password}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.errorFor('password')}
            disabled={submitting}
          />
          <PasswordStrength password={form.values.password} />
        </div>
        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={form.values.confirmPassword}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.errorFor('confirmPassword')}
          disabled={submitting}
        />
        <Button type="submit" loading={submitting} className="w-full">
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  );
}
