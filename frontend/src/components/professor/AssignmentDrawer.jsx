import React, { useState, useEffect } from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { IconX } from '../common/Icons.jsx';

export function AssignmentDrawer({ open, initialAssignment, onClose, onSaved }) {
  const { students, currentUser, createAssignment, updateAssignment } = useDashboard();

  const isEditing = Boolean(initialAssignment);

  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-24');
  const [driveLink, setDriveLink] = useState('');
  const [assignMode, setAssignMode] = useState('all');
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (initialAssignment) {
      setCode(initialAssignment.code || '');
      setTitle(initialAssignment.title || '');
      setCourse(initialAssignment.course || '');
      setDescription(initialAssignment.description || '');
      setDueDate(initialAssignment.dueDate || '2026-12-24');
      setDriveLink(initialAssignment.driveLink || '');
      const allSelected = students.every((s) => initialAssignment.assignedTo.includes(s.id));
      setAssignMode(allSelected ? 'all' : 'selected');
      setSelectedStudentIds(initialAssignment.assignedTo || []);
    } else {
      setCode('');
      setTitle('');
      setCourse(
        currentUser.id === 'prof-1'
          ? 'CS301 · Distributed Systems'
          : 'SE304 · Human-Computer Systems'
      );
      setDescription('');
      setDueDate('2026-12-24');
      setDriveLink('https://drive.google.com/drive/folders/');
      setAssignMode('all');
      setSelectedStudentIds(students.map((s) => s.id));
    }
    setErrors({});
  }, [open, initialAssignment, students, currentUser.id]);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  if (!open) return null;

  const toggleStudent = (id) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const validate = () => {
    const next = {};
    if (!title.trim()) next.title = 'Assignment title is required.';
    if (!description.trim()) next.description = 'Provide clear instructions or deliverables.';
    if (!dueDate) next.dueDate = 'Select a due date.';
    try {
      const url = new URL(driveLink.trim());
      if (!['http:', 'https:'].includes(url.protocol)) {
        next.driveLink = 'Enter a valid https:// URL.';
      }
    } catch {
      next.driveLink = 'Enter a valid external Drive link (https://...).';
    }
    const recipients = assignMode === 'all' ? students.map((s) => s.id) : selectedStudentIds;
    if (recipients.length === 0) {
      next.recipients = 'Assign this task to at least one student.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const assignedTo = assignMode === 'all' ? students.map((s) => s.id) : selectedStudentIds;
    const payload = {
      code,
      title,
      course,
      description,
      dueDate,
      driveLink,
      assignedTo,
    };

    if (isEditing) {
      updateAssignment(initialAssignment.id, payload);
      onSaved(initialAssignment.id);
    } else {
      const newId = createAssignment(payload);
      onSaved(newId);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div
        className="w-full max-w-lg h-full bg-white dark:bg-[#121214] border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              {isEditing ? `Editing ${initialAssignment.code}` : 'New Deliverable'}
            </div>
            <h2
              id="drawer-title"
              className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5"
            >
              {isEditing ? 'Edit Assignment' : 'Create Assignment'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Close drawer"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Code
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Auto"
                className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0C] font-mono text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Course
              </label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0C] text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Distributed Tracing Lab"
              className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0C] text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400"
            />
            {errors.title && <p className="text-[11px] text-red-600 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Description & Submission Instructions *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline grading criteria, required file naming, and expected deliverables..."
              className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0C] text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 resize-y"
            />
            {errors.description && (
              <p className="text-[11px] text-red-600 mt-1">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Due Date *
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0C] font-mono text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400"
              />
              {errors.dueDate && <p className="text-[11px] text-red-600 mt-1">{errors.dueDate}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                External Drive Link *
              </label>
              <input
                type="url"
                value={driveLink}
                onChange={(e) => setDriveLink(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0C] font-mono text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400"
              />
              {errors.driveLink && (
                <p className="text-[11px] text-red-600 mt-1">{errors.driveLink}</p>
              )}
            </div>
          </div>

          {/* Audience / Recipient Selector */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Assign To *
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAssignMode('all')}
                className={`px-3 py-2 rounded-md border text-xs font-medium transition-colors ${
                  assignMode === 'all'
                    ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                }`}
              >
                All Students ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setAssignMode('selected')}
                className={`px-3 py-2 rounded-md border text-xs font-medium transition-colors ${
                  assignMode === 'selected'
                    ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                }`}
              >
                Selected Students
              </button>
            </div>

            {assignMode === 'selected' && (
              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden">
                {students.map((stu) => {
                  const checked = selectedStudentIds.includes(stu.id);
                  return (
                    <label
                      key={stu.id}
                      className="flex items-center justify-between px-3 py-2.5 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStudent(stu.id)}
                          className="h-3.5 w-3.5 rounded accent-zinc-900 dark:accent-zinc-100"
                        />
                        <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                          {stu.name}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-zinc-400">{stu.rollNo}</span>
                    </label>
                  );
                })}
              </div>
            )}
            {errors.recipients && (
              <p className="text-[11px] text-red-600">{errors.recipients}</p>
            )}
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors"
            >
              {isEditing ? 'Save Changes' : 'Publish Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
