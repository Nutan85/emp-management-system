import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, Plus } from 'lucide-react';
import { api } from '../../api';
import { Alert, Avatar, Badge, Field, Modal, PageHeader, Spinner, btnDanger, btnGhost, btnPrimary, inputClass } from '../../components/ui';
import { inr } from '../../lib/format';

const EMPTY = {
  name: '',
  email: '',
  password: 'Employee@123',
  designation: 'SERVICE ENGINEER',
  phone: '',
  salary: '',
  oldBalance: '',
  loan: '',
  deduction: '',
  branch: 'Mumbai HQ',
  department: 'Engineering',
  salaryTemplate: 'Standard Monthly',
  biometricDevice: 'BIO-MUM-01',
  status: 'Active',
};

export default function AdminEmployees() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const [view, setView] = useState('grid');
  const [employees, setEmployees] = useState(null);
  const [filters, setFilters] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null);

  async function load(query = search) {
    try {
      const data = await api(`/employees?search=${encodeURIComponent(query)}`);
      setEmployees(data.employees);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load(params.get('q') || '');
    setSearch(params.get('q') || '');
    api('/reports/filters').then(setFilters).catch(() => {});
  }, [params]);

  function edit(employee) {
    setForm({
      ...EMPTY,
      ...employee,
      password: '',
      salary: employee.salary,
      oldBalance: employee.oldBalance,
      loan: employee.loan,
      deduction: employee.deduction,
    });
  }

  async function save(event) {
    event.preventDefault();
    setError('');
    try {
      if (form._id) {
        await api(`/employees/${form._id}`, { method: 'PUT', body: form });
      } else {
        await api('/employees', { method: 'POST', body: form });
      }
      setForm(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(employee) {
    if (!window.confirm(`Remove ${employee.name} from the directory?`)) return;
    try {
      await api(`/employees/${employee._id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function setStatus(employee, status) {
    try {
      await api(`/employees/${employee._id}`, { method: 'PUT', body: { status } });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="People"
        title="Employee Directory"
        subtitle="Staff profiles, designation, balance, and activation status."
        actions={
          <button type="button" className={btnPrimary} onClick={() => setForm({ ...EMPTY })}>
            <Plus size={16} /> Add Employee
          </button>
        }
      />
      <Alert>{error}</Alert>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          className={inputClass}
          placeholder="Search name, email, ID, designation"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            load(event.target.value);
          }}
        />
        <div className="flex gap-2">
          <button type="button" className={view === 'grid' ? btnPrimary : btnGhost} onClick={() => setView('grid')}><LayoutGrid size={16} /> Grid</button>
          <button type="button" className={view === 'list' ? btnPrimary : btnGhost} onClick={() => setView('list')}><List size={16} /> List</button>
        </div>
      </div>
      {!employees ? (
        <Spinner />
      ) : view === 'grid' ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {employees.map((employee) => (
            <article key={employee._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <Avatar name={employee.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{employee.name}</p>
                  <p className="text-xs text-slate-400">{employee.employeeId} · {employee.email}</p>
                </div>
                <Badge value={employee.status} />
              </div>
              <p className="mt-4 text-xs font-semibold tracking-wide text-teal-700">{employee.designation}</p>
              <p className="text-sm text-slate-500">{employee.department} · {employee.branch}</p>
              <p className="mt-3 text-xl font-semibold">{inr(employee.balance)}</p>
              <p className="text-xs text-slate-400">Balance</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <select className={inputClass} value={employee.status} onChange={(event) => setStatus(employee, event.target.value)}>
                  {['Active', 'Pending', 'Inactive'].map((status) => <option key={status}>{status}</option>)}
                </select>
                <button type="button" className={btnGhost} onClick={() => edit(employee)}>Edit</button>
                <button type="button" className={btnDanger} onClick={() => remove(employee)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                {['Employee', 'Designation', 'Branch', 'Balance', 'Status', ''].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee._id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <p className="font-medium">{employee.name}</p>
                    <p className="text-xs text-slate-400">{employee.employeeId}</p>
                  </td>
                  <td className="px-4 py-3">{employee.designation}</td>
                  <td className="px-4 py-3">{employee.branch}</td>
                  <td className="px-4 py-3">{inr(employee.balance)}</td>
                  <td className="px-4 py-3"><Badge value={employee.status} /></td>
                  <td className="px-4 py-3">
                    <button type="button" className={btnGhost} onClick={() => edit(employee)}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <Modal title={form._id ? 'Edit employee' : 'Add Employee'} onClose={() => setForm(null)} wide>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field label="Name"><input className={inputClass} required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
            <Field label="Email"><input className={inputClass} type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
            <Field label="Password"><input className={inputClass} value={form.password} placeholder={form._id ? 'Leave blank to keep' : 'Employee@123'} onChange={(event) => setForm({ ...form, password: event.target.value })} /></Field>
            <Field label="Phone"><input className={inputClass} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Field>
            <Field label="Designation">
              <input className={inputClass} value={form.designation} onChange={(event) => setForm({ ...form, designation: event.target.value })} list="designations" />
              <datalist id="designations">
                {['SERVICE ENGINEER', 'DESIGN ENGINEER', 'HR EXECUTIVE', 'ACCOUNTS EXECUTIVE'].map((item) => <option key={item} value={item} />)}
              </datalist>
            </Field>
            <Field label="Status">
              <select className={inputClass} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                {['Active', 'Pending', 'Inactive'].map((status) => <option key={status}>{status}</option>)}
              </select>
            </Field>
            <Field label="Branch">
              <input className={inputClass} value={form.branch} list="branches" onChange={(event) => setForm({ ...form, branch: event.target.value })} />
              <datalist id="branches">{filters?.branches?.map((item) => <option key={item} value={item} />)}</datalist>
            </Field>
            <Field label="Department">
              <input className={inputClass} value={form.department} list="departments" onChange={(event) => setForm({ ...form, department: event.target.value })} />
              <datalist id="departments">{filters?.departments?.map((item) => <option key={item} value={item} />)}</datalist>
            </Field>
            <Field label="Salary template">
              <input className={inputClass} value={form.salaryTemplate} list="templates" onChange={(event) => setForm({ ...form, salaryTemplate: event.target.value })} />
              <datalist id="templates">{filters?.templates?.map((item) => <option key={item} value={item} />)}</datalist>
            </Field>
            <Field label="Biometric device">
              <input className={inputClass} value={form.biometricDevice} list="devices" onChange={(event) => setForm({ ...form, biometricDevice: event.target.value })} />
              <datalist id="devices">{filters?.devices?.map((item) => <option key={item} value={item} />)}</datalist>
            </Field>
            <Field label="Payable salary"><input className={inputClass} type="number" min="0" value={form.salary} onChange={(event) => setForm({ ...form, salary: event.target.value })} /></Field>
            <Field label="Old balance"><input className={inputClass} type="number" value={form.oldBalance} onChange={(event) => setForm({ ...form, oldBalance: event.target.value })} /></Field>
            <Field label="Loan"><input className={inputClass} type="number" min="0" value={form.loan} onChange={(event) => setForm({ ...form, loan: event.target.value })} /></Field>
            <Field label="Deduction"><input className={inputClass} type="number" min="0" value={form.deduction} onChange={(event) => setForm({ ...form, deduction: event.target.value })} /></Field>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button type="button" className={btnGhost} onClick={() => setForm(null)}>Cancel</button>
              <button className={btnPrimary} type="submit">Save employee</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
