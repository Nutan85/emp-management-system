import { parseDateInput, startOfDay } from './time.js';

export const SPECIAL_APPROVAL_CODE = 'KP-ADMIN';
export const EXPENSE_OPEN_DAYS = 2;

export function expenseAgeDays(dateStr, now = new Date()) {
  const target = startOfDay(parseDateInput(dateStr));
  const today = startOfDay(now);
  return Math.round((today - target) / 86400000);
}
