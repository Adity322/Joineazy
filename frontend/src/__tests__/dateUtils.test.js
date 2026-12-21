import { describe, it, expect } from 'vitest';
import {
  getDaysRemaining,
  isOverdue,
  formatRelativeDue,
  getDecember2026Grid,
} from '../utils/dateUtils.js';

const REF_DATE = new Date('2026-12-18T12:00:00.000Z');

describe('dateUtils', () => {
  it('detects overdue assignments when not submitted', () => {
    expect(isOverdue('2026-12-15', false, REF_DATE)).toBe(true);
    expect(isOverdue('2026-12-15', true, REF_DATE)).toBe(false);
    expect(isOverdue('2026-12-19', false, REF_DATE)).toBe(false);
  });

  it('computes relative due labels accurately', () => {
    expect(getDaysRemaining('2026-12-19', REF_DATE)).toBe(1);
    expect(formatRelativeDue('2026-12-19', false, REF_DATE)).toBe('Due tomorrow');
    expect(formatRelativeDue('2026-12-15', false, REF_DATE)).toBe('3d overdue');
    expect(formatRelativeDue('2026-12-15', true, REF_DATE)).toBe('Completed');
  });

  it('generates a complete 7-column December 2026 grid', () => {
    const grid = getDecember2026Grid();
    expect(grid.length % 7).toBe(0);
    const days = grid.filter(Boolean);
    expect(days.length).toBe(31);
    expect(days[0].iso).toBe('2026-12-01');
    expect(days[30].iso).toBe('2026-12-31');
  });
});
