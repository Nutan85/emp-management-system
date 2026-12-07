import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../../api';
import { Alert, Badge, Field, Modal, PageHeader, Spinner, StatCard, btnGhost, btnPrimary, inputClass } from '../../components/ui';
import { prettyDate, todayInput } from '../../lib/format';

const COLUMNS = ['Pending', 'In-progress', 'Completed'];

export default function AdminTasks() {
  const [data, setData] = useState(null);
  const [priority, setPriority] = useState('All');
  const [employees, setEmployees] = useState([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', detail: '', priority: 'Urgent', employeeId: '', dueDate: todayInput() });

  async function load(nextPriority = priority) {
    try {
      setData(await api(`/tasks?priority=${encodeURIComponent(nextPriority)}`));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
    api('/employees').then((result) => setEmployees(result.employees)).catch(() => {});
  }, []);

  async function create(event) {
    event.preventDefault();
    try {
      await api('/tasks', { method: 'POST', body: form });
      setOpen(false);
      setForm({ title: '', detail: '', priority: 'Normal', employeeId: '', dueDate: todayInput() });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function move(task, status) {
    await api(`/tasks/${task._id}`, { method: 'PATCH', body: { status } });
    load();
  }

  async function remove(task) {
    if (!window.confirm('Delete this task?')) return;
    await api(`/tasks/${task._id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div>
      <PageHeader
        eyebrow="Work"
        title="Task Management"
        subtitle="Assign shop-floor and office work, then track it from pending to completed."
        actions={
          <>
            <button type="button" className={priority === 'Urgent' ? btnPrimary : btnGhost} onClick={() => { const next = priority === 'Urgent' ? 'All' : 'Urgent'; setPriority(next); load(next); }}>
              Urgent
            </button>
            <button type="button" className={btnPrimary} onClick={() => setOpen(true)}><Plus size={16} /> Add New Task</button>
          </>
        }
      />
      <Alert>{error}</Alert>
      {!data ? (
        <Spinner />
      ) : (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total" value={data.summary.total} />
            <StatCard label="Pending" value={data.summary.pending} accent="text-amber-700 bg-amber-50" />
            <StatCard label="In-Progress" value={data.summary.inProgress} accent="text-sky-700 bg-sky-50" />
            <StatCard label="Completed" value={data.summary.completed} accent="text-emerald-700 bg-emerald-50" />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {COLUMNS.map((column) => (
              <section key={column} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                <h2 className="px-2 py-2 text-sm font-semibold text-slate-700">{column}</h2>
                <div className="space-y-3">
                  {data.tasks.filter((task) => task.status === column).map((task) => (
                    <article key={task._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-slate-900">{task.title}</h3>
                        <Badge value={task.priority} />
                      </div>
                      <p className="mt-2 text-sm text-slate-500">{task.detail}</p>
                      <p className="mt-3 text-xs text-slate-400">{task.employeeId?.name} · due {prettyDate(task.dueDate)}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <select className={inputClass} value={task.status} onChange={(event) => move(task, event.target.value)}>
                          {COLUMNS.map((status) => <option key={status}>{status}</option>)}
                        </select>
                        <button type="button" className="text-xs font-semibold text-rose-600" onClick={() => remove(task)}>Delete</button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
      {open && (
        <Modal title="Add New Task" onClose={() => setOpen(false)}>
          <form onSubmit={create} className="space-y-4">
            <Field label="Title"><input className={inputClass} required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></Field>
            <Field label="Detail"><textarea className={inputClass} rows={3} value={form.detail} onChange={(event) => setForm({ ...form, detail: event.target.value })} /></Field>
            <Field label="Employee">
              <select className={inputClass} required value={form.employeeId} onChange={(event) => setForm({ ...form, employeeId: event.target.value })}>
                <option value="">Select employee</option>
                {employees.map((employee) => (
                  <option key={employee._id} value={employee._id}>{employee.name} · {employee.employeeId}</option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Priority">
                <select className={inputClass} value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
                  {['Urgent', 'Normal', 'Low'].map((item) => <option key={item}>{item}</option>)}
                </select>
              </Field>
              <Field label="Due date"><input type="date" className={inputClass} required value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></Field>
            </div>
            <button className={btnPrimary} type="submit">Create task</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
