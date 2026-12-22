import React, { useState } from 'react';
import { ApiError, api, hasErrors, validateCourse } from '../../api/index.js';
import { useForm } from '../../hooks/useForm.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Modal } from '../common/Modal.jsx';
import { Button } from '../common/Button.jsx';
import { FormField, TextAreaField } from '../common/FormField.jsx';

const INITIAL = { code: '', name: '', description: '' };

function Inner({ onClose, onSaved }) {
  const toast = useToast();
  const form = useForm(INITIAL, validateCourse);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    form.touchAll();
    if (hasErrors(form.clientErrors)) return;
    setSubmitting(true);
    setFormError('');
    try {
      const course = await api.courses.createCourse(form.values);
      toast.success(`${course.code} created.`);
      onSaved(course);
    } catch (err) {
      if (err instanceof ApiError && err.fields && Object.keys(err.fields).length) form.setServerErrors(err.fields);
      else setFormError(err.message || 'Could not create the course.');
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="New course"
      description="Create a course you teach. Students are enrolled automatically."
      dismissible={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" form="course-form" loading={submitting}>Create course</Button>
        </>
      }
    >
      <form id="course-form" onSubmit={submit} noValidate className="space-y-4 pt-1">
        {formError && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{formError}</p>}
        <FormField id="code" label="Course code" placeholder="CS340" value={form.values.code} onChange={form.handleChange} onBlur={form.handleBlur} error={form.errorFor('code')} disabled={submitting} />
        <FormField id="name" label="Course name" placeholder="Machine Learning" value={form.values.name} onChange={form.handleChange} onBlur={form.handleBlur} error={form.errorFor('name')} disabled={submitting} />
        <TextAreaField id="description" label="Description (optional)" rows={3} value={form.values.description} onChange={form.handleChange} onBlur={form.handleBlur} error={form.errorFor('description')} disabled={submitting} />
      </form>
    </Modal>
  );
}

export function CourseFormDialog({ open, ...props }) {
  return open ? <Inner {...props} /> : null;
}
