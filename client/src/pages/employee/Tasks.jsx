import { useEffect, useState } from 'react';
import { api } from '../../api';
import { Badge, PageHeader, Spinner, StatCard, inputClass } from '../../components/ui';
import { prettyDate } from '../../lib/format';

export default function EmployeeTasks() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    try {
      setData(await api('/tasks'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function update(task, status) {
    await api(`/tasks/${task._id}`, { method: 'PATCH', body: { status } });
    load();
  }

  if (error) return <p className="text-sm text-rose-600">{error}</p>;
  if (!data) return <Spinner />;

  return (
    <div>
      <PageHeader eyebrow="Assigned work" title="My Tasks" subtitle="Update status as you move work from pending to completed." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Pending" value={data.summary.pending} />
        <StatCard label="In-Progress" value={data.summary.inProgress} />
        <StatCard label="Completed" value={data.summary.completed} />
      </div>
      <div className="mt-4 space-y-3">
        {data.tasks.map((task) => (
          <article key={task._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{task.title}</h2>
                <p className="mt-1 text-sm text-slate-500">{task.detail}</p>
                <p className="mt-2 text-xs text-slate-400">Due {prettyDate(task.dueDate)}</p>
              </div>
              <Badge value={task.priority} />
            </div>
            <select className={`${inputClass} mt-4 max-w-xs`} value={task.status} onChange={(event) => update(task, event.target.value)}>
              {['Pending', 'In-progress', 'Completed'].map((status) => <option key={status}>{status}</option>)}
            </select>
          </article>
        ))}
        {data.tasks.length === 0 && <p className="text-sm text-slate-400">No tasks assigned.</p>}
      </div>
    </div>
  );
}
