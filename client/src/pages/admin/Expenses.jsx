import { useEffect, useState } from 'react';
import { api } from '../../api';
import { Alert, Badge, Field, Modal, PageHeader, Spinner, btnGhost, btnPrimary, inputClass } from '../../components/ui';
import { inr, prettyDate } from '../../lib/format';

export default function AdminExpenses() {
  const [expenses, setExpenses] = useState(null);
  const [error, setError] = useState('');
  const [decision, setDecision] = useState(null);
  const [remark, setRemark] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setExpenses((await api('/expenses')).expenses);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function open(expense, status) {
    setDecision({ expense, status });
    setRemark(status === 'Rejected' ? expense.remark || '' : '');
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api(`/expenses/${decision.expense._id}/status`, {
        method: 'PATCH',
        body: { status: decision.status, remark },
      });
      setDecision(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (error && !expenses) return <p className="text-sm text-rose-600">{error}</p>;
  if (!expenses) return <Spinner />;

  return (
    <div>
      <PageHeader eyebrow="Claims" title="Expense Claims" subtitle="Review travel, food, supplies, loan, and other bills. Claims older than 2 days need special approval code KP-ADMIN. Receipts can be images or PDFs up to 5MB." />
      <Alert>{error}</Alert>
      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                {['Employee', 'Bill date', 'Category', 'Amount', 'Description', 'Receipt', 'Status', 'Remark', 'Decision'].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense._id} className="border-t border-slate-100 align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium">{expense.employeeId?.name}</p>
                    <p className="text-xs text-slate-400">{prettyDate(expense.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {prettyDate(expense.expenseDate || expense.createdAt)}
                    {expense.specialApproval ? <p className="text-xs text-amber-700">Special approval</p> : null}
                  </td>
                  <td className="px-4 py-3">{expense.category}</td>
                  <td className="px-4 py-3 font-semibold">{inr(expense.amount)}</td>
                  <td className="px-4 py-3 max-w-xs">{expense.description}</td>
                  <td className="px-4 py-3">
                    {expense.receiptFileUrl ? (
                      <a className="font-semibold text-teal-700" href={expense.receiptFileUrl} target="_blank" rel="noreferrer">Open</a>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3"><Badge value={expense.status} /></td>
                  <td className="px-4 py-3 max-w-xs text-slate-600">
                    {expense.remark || '—'}
                    {expense.remarkBy ? <p className="mt-1 text-xs text-slate-400">— {expense.remarkBy}</p> : null}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" className={btnGhost} onClick={() => open(expense, 'Approved')}>Approve</button>
                      <button type="button" className={btnGhost} onClick={() => open(expense, 'Rejected')}>Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {expenses.length === 0 && <p className="px-5 py-8 text-sm text-slate-400">No expense claims yet.</p>}
      </div>

      {decision && (
        <Modal
          title={`${decision.status === 'Rejected' ? 'Reject' : 'Approve'} expense claim`}
          onClose={() => setDecision(null)}
        >
          <form onSubmit={submit} className="space-y-4">
            <Alert>{error}</Alert>
            <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">
                {decision.expense.employeeId?.name} · {decision.expense.category} · {inr(decision.expense.amount)}
              </p>
              <p className="mt-1">{decision.expense.description}</p>
            </div>
            <Field label={decision.status === 'Rejected' ? 'Rejection reason / remark' : 'Remark (optional)'}>
              <textarea
                className={inputClass}
                rows={4}
                value={remark}
                onChange={(event) => setRemark(event.target.value)}
                required={decision.status === 'Rejected'}
                placeholder={
                  decision.status === 'Rejected'
                    ? 'Tell the employee why this claim is rejected'
                    : 'Optional note shown to the employee'
                }
              />
            </Field>
            <div className="flex justify-end gap-2">
              <button type="button" className={btnGhost} onClick={() => setDecision(null)}>Cancel</button>
              <button className={btnPrimary} type="submit" disabled={busy}>
                {busy ? 'Saving…' : decision.status === 'Rejected' ? 'Reject claim' : 'Approve claim'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
