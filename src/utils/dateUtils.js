import { REFERENCE_DATE_ISO } from '../data/seedData.js';

export function getReferenceDate() {
  return new Date(REFERENCE_DATE_ISO);
}

export function parseISODate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 17, 30, 0));
}

export function getDaysRemaining(dueDateStr, referenceDate = getReferenceDate()) {
  const due = parseISODate(dueDateStr);
  const startOfRef = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );
  const startOfDue = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  return Math.round((startOfDue - startOfRef) / (1000 * 60 * 60 * 24));
}

export function isOverdue(dueDateStr, isSubmitted, referenceDate = getReferenceDate()) {
  if (isSubmitted) return false;
  return getDaysRemaining(dueDateStr, referenceDate) < 0;
}

export function formatShortDate(dateStr) {
  const d = parseISODate(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatFullDate(dateStr) {
  const d = parseISODate(dateStr);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatTimestamp(isoString) {
  const d = new Date(isoString);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeDue(dueDateStr, isSubmitted, referenceDate = getReferenceDate()) {
  if (isSubmitted) return 'Completed';
  const diff = getDaysRemaining(dueDateStr, referenceDate);
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  return `In ${diff} days`;
}

export function getDecember2026Grid() {
  // December 1, 2026 is a Tuesday (day index 2 in Sun=0..Sat=6)
  const leadingBlanks = 2;
  const totalDays = 31;
  const cells = [];
  for (let i = 0; i < leadingBlanks; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day++) {
    const padded = String(day).padStart(2, '0');
    cells.push({
      day,
      iso: `2026-12-${padded}`,
      isToday: day === 18,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}
