import { describe, expect, it } from 'vitest';
import { dueInfo, formatDateTime, isPast, toDatetimeLocal } from '../utils/dates.js';

const NOW = new Date('2026-12-22T10:00:00').getTime();
const at = (offsetMs) => new Date(NOW + offsetMs).toISOString();
const H = 3600000;
const D = 24 * H;

describe('dueInfo', () => {
  it('describes upcoming deadlines and flags the next 48 hours as soon', () => {
    expect(dueInfo(at(30 * 60000), NOW)).toEqual({ text: 'Due in 30 mins', tone: 'soon' });
    expect(dueInfo(at(5 * H), NOW)).toEqual({ text: 'Due in 5 hrs', tone: 'soon' });
    expect(dueInfo(at(3 * D), NOW)).toEqual({ text: 'Due in 3 days', tone: 'ok' });
  });

  it('describes overdue deadlines', () => {
    expect(dueInfo(at(-2 * H), NOW)).toEqual({ text: 'Overdue by 2 hrs', tone: 'overdue' });
    expect(dueInfo(at(-1 * D - 6 * H), NOW).tone).toBe('overdue');
    expect(dueInfo(at(-4 * D), NOW).text).toBe('Overdue by 4 days');
  });

  it('uses singular units', () => {
    expect(dueInfo(at(1 * H), NOW).text).toBe('Due in 1 hr');
  });
});

describe('date formatting', () => {
  it('round-trips through the datetime-local format', () => {
    const iso = new Date('2027-01-20T17:30:00').toISOString();
    expect(toDatetimeLocal(iso)).toBe('2027-01-20T17:30');
    expect(new Date(toDatetimeLocal(iso)).toISOString()).toBe(iso);
  });

  it('formats date and time together', () => {
    const text = formatDateTime(new Date('2026-12-28T17:30:00').toISOString());
    expect(text).toContain('Dec 28, 2026');
    expect(text).toMatch(/5:30\s?PM/);
  });

  it('knows what is in the past', () => {
    expect(isPast(at(-1), NOW)).toBe(true);
    expect(isPast(at(1000), NOW)).toBe(false);
  });
});
