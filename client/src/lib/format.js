export function inr(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function prettyDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function todayInput() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function currentMonthInput() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function prettyMonth(value) {
  if (!value) return '—';
  const [year, month] = String(value).split('-').map(Number);
  if (!year || !month) return String(value);
  return new Date(year, month - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

const AVATAR_COLORS = ['bg-teal-700', 'bg-indigo-700', 'bg-amber-700', 'bg-rose-700', 'bg-sky-700', 'bg-violet-700'];

export function avatarColor(name = '') {
  const index = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

export const STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  Inactive: 'bg-slate-100 text-slate-600 ring-slate-200',
  Present: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Absent: 'bg-rose-50 text-rose-700 ring-rose-200',
  'Half Day': 'bg-amber-50 text-amber-800 ring-amber-200',
  'Late Commers': 'bg-orange-50 text-orange-700 ring-orange-200',
  'On Leave': 'bg-sky-50 text-sky-700 ring-sky-200',
  Approved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
  Urgent: 'bg-rose-50 text-rose-700 ring-rose-200',
  Normal: 'bg-slate-100 text-slate-700 ring-slate-200',
  Low: 'bg-violet-50 text-violet-700 ring-violet-200',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'In-progress': 'bg-sky-50 text-sky-700 ring-sky-200',
  Paid: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Processing: 'bg-sky-50 text-sky-700 ring-sky-200',
};

export const MASTER_LINKS = [
  ['branch', 'Branch'],
  ['department', 'Department'],
  ['biometric-device', 'Biometric Device'],
  ['rules', 'Rules'],
  ['timings', 'Timings'],
  ['public-holiday', 'Public Holiday'],
  ['exception-day', 'Exception Day'],
  ['salary-template', 'Salary Template'],
  ['leave-template', 'Leave Template'],
  ['job-work-item', 'Job Work Item'],
  ['super-groups', 'Super Groups'],
  ['settings', 'Settings'],
];
