import { useEffect, useState } from 'react';
import { api } from '../../api';
import { Alert, Avatar, Badge, Modal, PageHeader, Spinner, btnGhost, btnPrimary, inputClass, labelClass } from '../../components/ui';
import { prettyDate, todayInput } from '../../lib/format';

const STATS = [
  ['total', 'Total'],
  ['present', 'Present'],
  ['absent', 'Absent'],
  ['halfDay', 'Half Day'],
  ['late', 'Late Commers'],
  ['onLeave', 'On Leave'],
];

export default function AdminAttendance() {
  const [date, setDate] = useState(todayInput());
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [logs, setLogs] = useState(null);
  const [remark, setRemark] = useState(null);
  const [text, setText] = useState('');
  const [shot, setShot] = useState('');

  async function load(nextDate = date) {
    setError('');
    try {
      setData(await api(`/attendance?date=${nextDate}`));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load(date);
  }, [date]);

  async function markAll() {
    if (!window.confirm('Mark every active employee present for this date? People already on leave stay on leave.')) return;
    try {
      setData(await api('/attendance/mark-all', { method: 'POST', body: { date } }));
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveRemark(event) {
    event.preventDefault();
    try {
      await api('/attendance/remark', {
        method: 'POST',
        body: { employeeId: remark.employee._id, date, text },
      });
      setRemark(null);
      setText('');
      load(date);
    } catch (err) {
      setError(err.message);
    }
  }

  async function openLogs(employeeId) {
    try {
      setLogs(await api(`/attendance/logs/${employeeId}`));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Daily control"
        title="Attendance Management"
        subtitle="Punch-in and punch-out register with camera snapshots, remarks, and a mark-all action."
        actions={
          <>
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} />
            <button type="button" className={btnPrimary} onClick={markAll}>Mark All</button>
          </>
        }
      />
      <Alert>{error}</Alert>
      {!data ? (
        <Spinner />
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {STATS.map(([key, label]) => (
              <div key={key} className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
                <p className="mt-1 text-2xl font-semibold">{data.stats[key]}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    {['Employee', 'Punch in', 'Punch out', 'Hours', 'Break', 'Status', 'Snapshot', 'Actions'].map((heading) => (
                      <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row) => (
                    <tr key={row.employee._id} className="border-t border-slate-100">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={row.employee.name} size="h-9 w-9" />
                          <div>
                            <p className="font-medium">{row.employee.name}</p>
                            <p className="text-xs text-slate-400">{row.employee.designation} · {row.employee.employeeId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{row.attendance?.punchInTime || '—'}</td>
                      <td className="px-4 py-3">{row.attendance?.punchOutTime || '—'}</td>
                      <td className="px-4 py-3">{row.attendance?.totalHours || '—'}</td>
                      <td className="px-4 py-3">{row.attendance?.breakHours || '—'}</td>
                      <td className="px-4 py-3"><Badge value={row.status} /></td>
                      <td className="px-4 py-3">
                        {row.attendance?.snapshotUrl ? (
                          <button type="button" onClick={() => setShot(row.attendance.snapshotUrl)}>
                            <img src={row.attendance.snapshotUrl} alt="" className="h-10 w-10 rounded-lg object-cover" />
                          </button>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button type="button" className={btnGhost} onClick={() => openLogs(row.employee._id)}>View Logs</button>
                          <button type="button" className={btnGhost} onClick={() => { setRemark(row); setText(''); }}>Add Remark</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {remark && (
        <Modal title={`Remark · ${remark.employee.name}`} onClose={() => setRemark(null)}>
          <form onSubmit={saveRemark} className="space-y-4">
            <label className="block">
              <span className={labelClass}>Note for {prettyDate(date)}</span>
              <textarea className={inputClass} rows={4} value={text} onChange={(event) => setText(event.target.value)} required />
            </label>
            <button className={btnPrimary} type="submit">Save remark</button>
          </form>
        </Modal>
      )}

      {logs && (
        <Modal title={`Logs · ${logs.employee.name}`} onClose={() => setLogs(null)} wide>
          <div className="space-y-3">
            {logs.logs.map((log) => (
              <div key={log._id} className="rounded-xl border border-slate-100 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{prettyDate(log.date)}</p>
                  <Badge value={log.status} />
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {log.punchInTime || '—'} → {log.punchOutTime || '—'} · {log.totalHours || '—'} · break {log.breakHours || '—'}
                </p>
                {log.remarks?.length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm text-slate-600">
                    {log.remarks.map((item) => (
                      <li key={item._id}>“{item.text}” — {item.authorName}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {logs.logs.length === 0 && <p className="text-sm text-slate-400">No logs yet.</p>}
          </div>
        </Modal>
      )}

      {shot && (
        <Modal title="Attendance snapshot" onClose={() => setShot('')}>
          <img src={shot} alt="Attendance snapshot" className="w-full rounded-xl" />
        </Modal>
      )}
    </div>
  );
}
