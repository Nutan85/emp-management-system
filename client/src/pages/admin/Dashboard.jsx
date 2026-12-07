import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { IndianRupee, Landmark, Users, Wallet } from 'lucide-react';
import { api } from '../../api';
import { Badge, PageHeader, Spinner, StatCard } from '../../components/ui';
import { inr, prettyDate } from '../../lib/format';

const COLORS = ['#0f766e', '#d97706', '#e11d48', '#4f46e5', '#0284c7'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard/admin')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="text-sm text-rose-600">{error}</p>;
  if (!data) return <Spinner />;

  const { payroll, attendance } = data;

  return (
    <div>
      <PageHeader
        eyebrow="KP Industries"
        title="DashBoard"
        subtitle="Payment staff summary for the current payroll cycle, with live attendance and open requests."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Payment staff summary" value={`${payroll.staffCount} staff`} hint="Active employees on payroll" icon={Users} />
        <StatCard label="Old Balance" value={inr(payroll.oldBalance)} hint="Carried from the previous cycle" icon={Wallet} accent="text-amber-700 bg-amber-50" />
        <StatCard label="Payable Salary" value={inr(payroll.payableSalary)} hint="Gross payable before adjustments" icon={Landmark} accent="text-indigo-700 bg-indigo-50" />
        <StatCard label="Loan summary" value={inr(payroll.loanSummary)} hint="Outstanding staff loans" icon={IndianRupee} accent="text-rose-700 bg-rose-50" />
      </div>
      <div className="mt-4 flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#0A0E1A] to-teal-900 px-6 py-6 text-white sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-teal-100">Net Payable</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">{inr(payroll.netPayable)}</p>
        </div>
        <p className="max-w-sm text-sm text-teal-50/80">
          Salary {inr(payroll.payableSalary)} + old balance {inr(payroll.oldBalance)} − loans {inr(payroll.loanSummary)} − deductions {inr(payroll.deduction)}.
        </p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {[
          ['Total', attendance.total],
          ['Present', attendance.present],
          ['Absent', attendance.absent],
          ['Half Day', attendance.halfDay],
          ['Late Commers', attendance.late],
          ['On Leave', attendance.onLeave],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm xl:col-span-1">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1 text-xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
          <h2 className="font-semibold text-slate-900">Attendance, last 7 days</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.attendanceTrend}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="present" fill="#0f766e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="absent" fill="#fda4af" radius={[6, 6, 0, 0]} />
                <Bar dataKey="leave" fill="#7dd3fc" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="font-semibold text-slate-900">Expense mix</h2>
          <div className="mt-2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.expensesByCategory} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80}>
                  {data.expensesByCategory.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => inr(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-semibold">Payroll staff</h2>
          <Link to="/admin/employees" className="text-sm font-semibold text-teal-700">Directory</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                {['Employee', 'Payable', 'Old balance', 'Deduction', 'Loan', 'Net payable'].map((heading) => (
                  <th key={heading} className="px-5 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.staff.map((person) => (
                <tr key={person._id} className="border-t border-slate-100">
                  <td className="px-5 py-3">
                    <p className="font-medium">{person.name}</p>
                    <p className="text-xs text-slate-400">{person.designation} · {person.employeeId}</p>
                  </td>
                  <td className="px-5 py-3">{inr(person.salary)}</td>
                  <td className="px-5 py-3">{inr(person.oldBalance)}</td>
                  <td className="px-5 py-3">{inr(person.deduction)}</td>
                  <td className="px-5 py-3">{inr(person.loan)}</td>
                  <td className="px-5 py-3 font-semibold">{inr(person.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Queue title="Pending leave" empty="No leave waiting" rows={data.pendingLeaves} render={(row) => (
          <>
            <p className="font-medium">{row.employeeId?.name}</p>
            <p className="text-xs text-slate-500">{row.leaveType} · {prettyDate(row.startDate)} – {prettyDate(row.endDate)}</p>
          </>
        )} />
        <Queue title="Pending expenses" empty="No claims waiting" rows={data.pendingExpenses} render={(row) => (
          <>
            <p className="font-medium">{row.employeeId?.name} · {inr(row.amount)}</p>
            <p className="text-xs text-slate-500">{row.category} · {row.description}</p>
          </>
        )} />
      </div>
      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Tasks</h2>
          <div className="flex gap-2 text-xs">
            <Badge value={`${data.taskSummary.pending} Pending`} />
            <Badge value={`${data.taskSummary.inProgress} In-progress`} />
            <Badge value={`${data.taskSummary.completed} Completed`} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Queue({ title, rows, render, empty }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-3 space-y-3">
        {rows.length === 0 && <p className="text-sm text-slate-400">{empty}</p>}
        {rows.map((row) => (
          <div key={row._id} className="rounded-xl bg-slate-50 px-3 py-2.5">{render(row)}</div>
        ))}
      </div>
    </div>
  );
}
