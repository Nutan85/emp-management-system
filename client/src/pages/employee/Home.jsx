import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, ClipboardList, Receipt, ListTodo } from 'lucide-react';
import { api } from '../../api';
import { Badge, Spinner } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { inr, prettyDate } from '../../lib/format';

export default function EmployeeHome() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard/employee').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="text-sm text-rose-600">{error}</p>;
  if (!data) return <Spinner />;

  const links = [
    ['/employee/attendance', 'Mark attendance', 'Camera-verified punch in and punch out', CalendarCheck],
    ['/employee/tasks', 'My tasks', `${data.tasks.pending} pending · ${data.tasks.inProgress} in progress`, ListTodo],
    ['/employee/leave', 'Apply for leave', 'Casual, sick, comp off, earned', ClipboardList],
    ['/employee/expenses', 'Upload a bill', 'Images or PDFs up to 5MB', Receipt],
  ];

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">KP Industries</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Hello, {user?.name?.split(' ')[0]}</h1>
      <p className="mt-1 text-sm text-slate-500">{user?.designation} · {user?.department} · ID {user?.employeeId}</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl bg-[#0A0E1A] p-6 text-white lg:col-span-2">
          <p className="text-sm text-teal-100">Today</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-3xl font-semibold">{data.today?.status || 'Not marked'}</p>
              <p className="mt-2 text-sm text-slate-300">
                {data.today?.punchInTime ? `In ${data.today.punchInTime}` : 'Punch in is still open'}
                {data.today?.punchOutTime ? ` · Out ${data.today.punchOutTime}` : ''}
              </p>
            </div>
            <Link to="/employee/attendance" className="rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-[#04211c]">
              Open attendance
            </Link>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Net balance</p>
          <p className="mt-2 text-3xl font-semibold">{inr(user?.balance)}</p>
          <p className="mt-2 text-xs text-slate-400">Payable after loans and deductions</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {links.map(([to, title, subtitle, Icon]) => (
          <Link key={to} to={to} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
            <Icon className="text-teal-700" size={18} />
            <p className="mt-4 font-semibold">{title}</p>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Leave balance</h2>
          <div className="mt-4 space-y-3">
            {data.leaveBalances.map((item) => (
              <div key={item.type}>
                <div className="flex justify-between text-sm">
                  <span>{item.type}</span>
                  <span className="text-slate-500">{item.remaining} left of {item.entitled}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-teal-600" style={{ width: `${Math.min(100, (item.used / item.entitled) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Urgent tasks</h2>
          <div className="mt-3 space-y-3">
            {data.tasks.urgent.length === 0 && <p className="text-sm text-slate-400">No urgent work open.</p>}
            {data.tasks.urgent.map((task) => (
              <div key={task._id} className="rounded-xl bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{task.title}</p>
                  <Badge value={task.status} />
                </div>
                <p className="mt-1 text-xs text-slate-400">Due {prettyDate(task.dueDate)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
