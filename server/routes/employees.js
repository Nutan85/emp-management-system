import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User, { netBalance } from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

const LOCKED = new Set(['admin@kpindustries.com', 'employee@kpindustries.com']);

function money(body, current = {}) {
  const read = (field) => {
    if (body[field] === undefined || body[field] === '') return Number(current[field]) || 0;
    return Number(body[field]) || 0;
  };
  const salary = read('salary');
  const oldBalance = read('oldBalance');
  const loan = read('loan');
  const deduction = read('deduction');
  return { salary, oldBalance, loan, deduction, balance: netBalance({ salary, oldBalance, loan, deduction }) };
}

async function nextEmployeeId() {
  const rows = await User.find({}, 'employeeId');
  const max = rows.reduce((highest, row) => Math.max(highest, Number(row.employeeId) || 0), 10000);
  return String(max + 1);
}

router.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const filter = { role: 'employee' };
    if (search) {
      filter.$or = [
        { name: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
        { email: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
        { employeeId: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
        { designation: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
      ];
    }
    const employees = await User.find(filter).sort({ employeeId: 1 });
    res.json({ employees });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || 'Employee@123');
    if (!name || !email) return res.status(400).json({ message: 'Name and email are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    const employee = await User.create({
      employeeId: String(req.body.employeeId || '').trim() || (await nextEmployeeId()),
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: 'employee',
      designation: String(req.body.designation || 'SERVICE ENGINEER').trim(),
      phone: String(req.body.phone || '').trim(),
      branch: String(req.body.branch || 'Mumbai HQ').trim(),
      department: String(req.body.department || 'Engineering').trim(),
      salaryTemplate: String(req.body.salaryTemplate || 'Standard Monthly').trim(),
      biometricDevice: String(req.body.biometricDevice || 'BIO-MUM-01').trim(),
      status: ['Active', 'Pending', 'Inactive'].includes(req.body.status) ? req.body.status : 'Active',
      ...money(req.body),
    });
    res.status(201).json({ employee });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Email or employee ID already exists' });
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    const editable = [
      'name',
      'designation',
      'phone',
      'branch',
      'department',
      'salaryTemplate',
      'biometricDevice',
    ];
    for (const field of editable) {
      if (req.body[field] !== undefined) employee[field] = String(req.body[field]).trim();
    }
    if (req.body.email) employee.email = String(req.body.email).toLowerCase().trim();
    if (['Active', 'Pending', 'Inactive'].includes(req.body.status)) employee.status = req.body.status;
    Object.assign(employee, money(req.body, employee));
    if (req.body.password) {
      if (String(req.body.password).length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }
      employee.password = await bcrypt.hash(String(req.body.password), 10);
    }
    await employee.save();
    res.json({ employee });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Email or employee ID already exists' });
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    if (LOCKED.has(employee.email)) {
      return res.status(400).json({ message: 'The default test employee cannot be deleted' });
    }
    await employee.deleteOne();
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

export default router;
