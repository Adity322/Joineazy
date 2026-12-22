const dateTime = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const dateOnly = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

export const formatDateTime = (iso) => dateTime.format(new Date(iso));
export const formatShortDate = (iso) => dateOnly.format(new Date(iso));

// ISO string -> value for <input type="datetime-local"> (local time, no zone).
export function toDatetimeLocal(iso) {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

const plural = (n, unit) => `${n} ${unit}${n === 1 ? '' : 's'}`;

function span(ms) {
  if (ms < 3600000) return plural(Math.max(Math.round(ms / 60000), 1), 'min');
  if (ms < 2 * 86400000) return plural(Math.round(ms / 3600000), 'hr');
  return plural(Math.round(ms / 86400000), 'day');
}

export const isPast = (iso, now = Date.now()) => new Date(iso).getTime() < now;

// tone: 'overdue' (deadline passed) | 'soon' (under 48 hours) | 'ok'
export function dueInfo(iso, now = Date.now()) {
  const diff = new Date(iso).getTime() - now;
  if (diff < 0) return { text: `Overdue by ${span(-diff)}`, tone: 'overdue' };
  return { text: `Due in ${span(diff)}`, tone: diff < 2 * 86400000 ? 'soon' : 'ok' };
}
