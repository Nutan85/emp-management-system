import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api';
import { Alert, Badge, Field, Modal, PageHeader, Spinner, btnPrimary, inputClass } from '../../components/ui';
import { prettyDate, todayInput } from '../../lib/format';

const TYPES = ['Casual Leave', 'Sick Leave', 'Comp Off', 'Earned Leave'];

function dayCount(start, end) {
  if (!start || !end) return 0;
  if (String(start).includes('T') || String(end).includes('T')) {
    const from = new Date(start);
    const to = new Date(end);
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return 0;
    from.setHours(0, 0, 0, 0);
    to.setHours(0, 0, 0, 0);
    return Math.round((to - from) / 86400000) + 1;
  }
  const [sy, sm, sd] = String(start).split('-').map(Number);
  const [ey, em, ed] = String(end).split('-').map(Number);
  const from = new Date(sy, sm - 1, sd);
  const to = new Date(ey, em - 1, ed);
  return Math.round((to - from) / 86400000) + 1;
}

const emptyForm = () => ({
  leaveType: 'Casual Leave',
  startDate: todayInput(),
  endDate: todayInput(),
  reason: '',
});

export default function EmployeeLeaves() {
  const [leaves, setLeaves] = useState(null);
  const [balances, setBalances] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  async function load() {
    const data = await api('/leaves');
    setLeaves(data.leaves);
    setBalances(data.balances || []);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  const requested = dayCount(form.startDate, form.endDate);
  const selected = balances.find((item) => item.type === form.leaveType);
  const overBalance = selected && requested > selected.remaining;

  const rows = useMemo(() => leaves || [], [leaves]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (requested < 1) {
      setError('End date cannot be before the start date.');
      return;
    }
    if (overBalance) {
      setError(`${form.leaveType} has ${selected.remaining} day${selected.remaining === 1 ? '' : 's'} left.`);
      return;
    }
    setBusy(true);
    try {
      await api('/leaves', { method: 'POST', body: form });
      setMessage('Leave application submitted.');
      setOpen(false);
      setForm(emptyForm());
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Time off"
        title="Leave Management"
        subtitle="Check your balance, review past requests, and apply for casual, sick, comp off, or earned leave."
        actions={<button type="button" className={btnPrimary} onClick={() => { setOpen(true); setError(''); }}>Apply for leave</button>}
      />
      <div className="space-y-3">
        <Alert>{!open ? error : ''}</Alert>
        <Alert tone="ok">{message}</Alert>
      </div>
      {!leaves ? (
        <Spinner />
      ) : (
        <>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {balances.map((item) => {
              const usedShare = item.entitled ? Math.min(100, (item.used / item.entitled) * 100) : 0;
              return (
                <article key={item.type} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-semibold">{item.type}</h2>
                    <p className="text-sm font-semibold text-teal-800">{item.remaining} left</p>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{item.used} used of {item.entitled}</p>
                  <div className="mt-4 h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-teal-600" style={{ width: `${usedShare}%` }} />
                  </div>
                </article>
              );
            })}
          </div>
          <section className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-semibold">Request history</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    {['Type', 'Dates', 'Days', 'Reason', 'Status', 'Admin remark'].map((heading) => (
                      <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((leave) => {
                    return (
                      <tr key={leave._id} className="border-t border-slate-100 align-top">
                        <td className="px-4 py-3 font-medium">{leave.leaveType}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{prettyDate(leave.startDate)} – {prettyDate(leave.endDate)}</td>
                        <td className="px-4 py-3">{dayCount(leave.startDate, leave.endDate)}</td>
                        <td className="px-4 py-3 max-w-sm text-slate-600">{leave.reason}</td>
                        <td className="px-4 py-3"><Badge value={leave.status} /></td>
                        <td className="px-4 py-3 max-w-xs text-slate-600">
                          {leave.remark ? (
                            <span className={leave.status === 'Rejected' ? 'text-rose-700' : ''}>{leave.remark}</span>
                          ) : '—'}
                          {leave.remarkBy ? <p className="mt-1 text-xs text-slate-400">— {leave.remarkBy}</p> : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {rows.length === 0 && <p className="px-5 py-8 text-sm text-slate-400">No leave requests yet.</p>}
          </section>
        </>
      )}

      {open && (
        <Modal title="New leave application" onClose={() => setOpen(false)}>
          <form onSubmit={submit} className="space-y-4">
            <Alert>{error}</Alert>
            <Field label="Leave type">
              <select className={inputClass} value={form.leaveType} onChange={(event) => setForm({ ...form, leaveType: event.target.value })}>
                {TYPES.map((type) => <option key={type}>{type}</option>)}
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Start date">
                <input className={inputClass} type="date" required value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} />
              </Field>
              <Field label="End date">
                <input className={inputClass} type="date" required value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} />
              </Field>
            </div>
            <p className={`text-sm ${overBalance || requested < 1 ? 'text-rose-600' : 'text-slate-500'}`}>
              {requested < 1
                ? 'Choose an end date on or after the start date.'
                : `${requested} day${requested === 1 ? '' : 's'} requested${selected ? ` · ${selected.remaining} remaining` : ''}.`}
            </p>
            <Field label="Reason">
              <textarea className={inputClass} rows={4} required value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} />
            </Field>
            <button className={btnPrimary} type="submit" disabled={busy || requested < 1 || overBalance}>
              {busy ? 'Submitting…' : 'Submit application'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
