import { startOfDay } from './time.js';

export const LEAVE_ENTITLEMENT = {
  'Casual Leave': 12,
  'Sick Leave': 8,
  'Comp Off': 4,
  'Earned Leave': 15,
};

export function leaveDays(startDate, endDate) {
  return Math.round((startOfDay(endDate) - startOfDay(startDate)) / 86400000) + 1;
}

export function summarizeLeaves(leaves, year = new Date().getFullYear()) {
  const used = Object.fromEntries(Object.keys(LEAVE_ENTITLEMENT).map((type) => [type, 0]));
  for (const leave of leaves) {
    if (leave.status !== 'Approved' || !(leave.leaveType in used)) continue;
    const start = new Date(leave.startDate);
    const end = new Date(leave.endDate);
    if (start.getFullYear() !== year && end.getFullYear() !== year) continue;
    used[leave.leaveType] += leaveDays(leave.startDate, leave.endDate);
  }
  return Object.keys(LEAVE_ENTITLEMENT).map((type) => ({
    type,
    entitled: LEAVE_ENTITLEMENT[type],
    used: used[type],
    remaining: Math.max(0, LEAVE_ENTITLEMENT[type] - used[type]),
  }));
}
