import React, { useState } from 'react';
import { useAsync } from '../../hooks/useAsync.js';
import { ApiError, SUBMISSION_TYPES, api, hasErrors, validateAssignment } from '../../api/index.js';
import { useForm } from '../../hooks/useForm.js';
import { useToast } from '../../context/ToastContext.jsx';
import { isPast, toDatetimeLocal } from '../../utils/dates.js';
import { Modal } from '../common/Modal.jsx';
import { Button } from '../common/Button.jsx';
import { FormField, TextAreaField } from '../common/FormField.jsx';
import { IconAlert, IconUsers, IconBook } from '../common/Icons.jsx';

const TYPE_OPTIONS = {
  individual: { label: 'Individual', desc: 'Every student acknowledges for themselves.', Icon: IconBook },
  group: { label: 'Group', desc: 'Only the group leader acknowledges for the whole group.', Icon: IconUsers },
};

function defaultDeadline() {
  const d = new Date(Date.now() + 7 * 86400000);
  d.setHours(17, 30, 0, 0);
  return toDatetimeLocal(d.toISOString());
}

function Inner({ mode, courseId, assignment, onClose, onSaved }) {
  const toast = useToast();
  const editing = mode === 'edit';
  const [initial] = useState(() =>
    editing
      ? {
          title: assignment.title,
          description: assignment.description,
          deadline: toDatetimeLocal(assignment.deadline),
          oneDriveLink: assignment.oneDriveLink,
          submissionType: assignment.submissionType,
          assignedTo: assignment.assignedTo || null,
        }
      : { title: '', description: '', deadline: defaultDeadline(), oneDriveLink: '', submissionType: 'individual', assignedTo: null }
  );
  const form = useForm(initial, validateAssignment);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const { data: students } = useAsync(() => api.courses.listStudents(courseId), [courseId]);
  const picked = form.values.assignedTo ?? (students || []).map((s) => s.id);
  const toggle = (id) => form.setValue('assignedTo', picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  // The API refuses to change the type once students have submitted.
  const typeLocked = editing && assignment.tracking.submitted > 0;
  const deadlineValid = form.values.deadline && !Number.isNaN(new Date(form.values.deadline).getTime());
  const deadlineInPast = deadlineValid && isPast(new Date(form.values.deadline).toISOString());

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    form.touchAll();
    if (hasErrors(form.clientErrors)) return;
    if (form.values.submissionType === 'individual' && form.values.assignedTo?.length === 0) {
      setFormError('Select at least one student.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const saved = editing
        ? await api.assignments.updateAssignment(assignment.id, form.values)
        : await api.assignments.createAssignment(courseId, form.values);
      toast.success(editing ? 'Assignment updated.' : 'Assignment created.');
      onSaved(saved);
    } catch (err) {
      if (err instanceof ApiError && err.fields && Object.keys(err.fields).length) form.setServerErrors(err.fields);
      else setFormError(err.message || 'Could not save the assignment.');
      setSubmitting(false);
    }
  };

  const typeError = form.errorFor('submissionType');

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Edit assignment' : 'New assignment'}
      description={editing ? 'Changes are visible to students straight away.' : 'Students enrolled in this course will see it immediately.'}
      size="lg"
      dismissible={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" form="assignment-form" loading={submitting}>
            {editing ? 'Save changes' : 'Create assignment'}
          </Button>
        </>
      }
    >
      <form id="assignment-form" onSubmit={submit} noValidate className="space-y-4 pt-1">
        {formError && (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-3 text-sm text-rose-700 dark:text-rose-300">
            <IconAlert className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}
        <FormField id="title" label="Title" placeholder="e.g. Raft Log Replication" value={form.values.title} onChange={form.handleChange} onBlur={form.handleBlur} error={form.errorFor('title')} disabled={submitting} />
        <TextAreaField
          id="description"
          label="Description"
          placeholder="What should students build or submit, and how will it be assessed?"
          value={form.values.description}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.errorFor('description')}
          disabled={submitting}
          counter={<span className="text-xs text-zinc-400 tabular-nums">{form.values.description.length}/2000</span>}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="deadline"
            label="Deadline"
            type="datetime-local"
            value={form.values.deadline}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.errorFor('deadline')}
            hint={deadlineInPast ? 'This deadline is in the past, so the assignment will show as overdue.' : 'Date and time, in your local timezone.'}
            disabled={submitting}
            inputClassName="[color-scheme:light] dark:[color-scheme:dark]"
          />
          <FormField
            id="oneDriveLink"
            label="OneDrive link"
            type="url"
            inputMode="url"
            placeholder="https://1drv.ms/f/..."
            value={form.values.oneDriveLink}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.errorFor('oneDriveLink')}
            disabled={submitting}
          />
        </div>

        <fieldset disabled={submitting || typeLocked}>
          <legend className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mb-1.5">Submission type</legend>
          <div role="radiogroup" aria-label="Submission type" className="grid grid-cols-2 gap-3">
            {SUBMISSION_TYPES.map((value) => {
              const { label, desc, Icon } = TYPE_OPTIONS[value];
              const selected = form.values.submissionType === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={submitting || typeLocked}
                  onClick={() => form.setValue('submissionType', value)}
                  className={`text-left rounded-xl border p-3.5 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 dark:focus-visible:ring-zinc-100/40 disabled:cursor-not-allowed ${
                    selected
                      ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/60 hover:border-zinc-900 dark:hover:border-zinc-100 disabled:opacity-50 disabled:hover:border-zinc-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <p className="mt-1.5 text-sm font-semibold">{label}</p>
                  <p className={`mt-0.5 text-xs leading-snug ${selected ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-500 dark:text-zinc-400'}`}>{desc}</p>
                </button>
              );
            })}
          </div>
          {typeLocked && <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">Locked because students have already submitted.</p>}
          {typeError && <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{typeError}</p>}
        </fieldset>
        {form.values.submissionType === 'individual' ? (
          <fieldset disabled={submitting}>
            <legend className="text-sm font-medium mb-1.5">Assign to ({picked.length} of {students?.length ?? 0} students)</legend>
            <div className="max-h-40 overflow-y-auto rounded-lg border border-zinc-300 dark:border-zinc-700 p-2 grid sm:grid-cols-2 gap-1">
              {(students || []).map((s) => (
                <label key={s.id} className="flex items-center gap-2 px-1.5 py-1 text-sm">
                  <input type="checkbox" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} />
                  {s.name}
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="text-xs text-zinc-500">Group work goes to every group in this course.</p>
        )}
      </form>
    </Modal>
  );
}

export function AssignmentFormDialog({ open, ...props }) {
  return open ? <Inner {...props} /> : null;
}
