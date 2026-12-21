export function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportClassMatrixToCsv({ students, assignments, professorName }) {
  const headers = [
    'Student Name',
    'Roll No',
    'Email',
    ...assignments.map((a) => `${a.code} (${a.title})`),
    'Completion Rate',
  ];

  const rows = students.map((student) => {
    let assignedCount = 0;
    let submittedCount = 0;

    const statuses = assignments.map((asg) => {
      if (!asg.assignedTo.includes(student.id)) {
        return 'Not Assigned';
      }
      assignedCount += 1;
      const sub = asg.submissions[student.id];
      if (sub) {
        submittedCount += 1;
        return `Submitted (${new Date(sub.submittedAt).toLocaleDateString('en-US')})`;
      }
      return 'Pending';
    });

    const pct = assignedCount > 0 ? `${Math.round((submittedCount / assignedCount) * 100)}%` : 'N/A';

    return [student.name, student.rollNo, student.email, ...statuses, pct];
  });

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = professorName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `joineazy-matrix-${slug}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAssignmentRosterToCsv({ assignment, roster, filter = 'all' }) {
  const headers = [
    'Assignment Code',
    'Assignment Title',
    'Due Date',
    'Student Name',
    'Roll No',
    'Email',
    'Status',
    'Submitted At',
    'Note',
  ];

  const rows = roster.map(({ student, submission }) => [
    assignment.code,
    assignment.title,
    assignment.dueDate,
    student.name,
    student.rollNo,
    student.email,
    submission ? 'Submitted' : 'Not Submitted',
    submission ? new Date(submission.submittedAt).toLocaleString('en-US') : '',
    submission?.note || '',
  ]);

  // BOM so Excel opens UTF-8 (names, curly quotes) correctly
  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = String(assignment.code).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `joineazy-${slug}-${filter}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  return ok;
}