import { Router } from 'express';
import Payroll from '../models/Payroll.js';
import User from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { computePayroll, normalizeMonth } from '../utils/payroll.js';

const router = Router();
router.use(requireAuth);

function payrollFields(snapshot) {
  const { monthLabel, ...fields } = snapshot;
  return fields;
}

router.get('/me', async (req, res, next) => {
  try {
    if (req.user.role !== 'employee') {
      return res.status(403).json({ message: 'Employee access required' });
    }
    const month = normalizeMonth(req.query.month);
    const employee = await User.findById(req.user.id);
    const snapshot = await computePayroll(employee, month);
    const monthDoc = await Payroll.findOne({ employeeId: employee._id, month });
    const payslips = await Payroll.find({ employeeId: employee._id }).sort({ month: -1 });
    res.json({
      month,
      snapshot: {
        ...snapshot,
        receiptUrl: monthDoc?.receiptUrl || '',
        receiptName: monthDoc?.receiptName || '',
        uploadedAt: monthDoc?.uploadedAt || null,
        paymentStatus: monthDoc?.status || 'Pending',
      },
      payslips,
      employee: {
        name: employee.name,
        employeeId: employee.employeeId,
        designation: employee.designation,
        department: employee.department,
        salary: employee.salary,
        salaryTemplate: employee.salaryTemplate,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const month = normalizeMonth(req.query.month);
    const employees = await User.find({ role: 'employee' }).sort({ employeeId: 1 });
    const docs = await Payroll.find({ month });
    const byEmployee = new Map(docs.map((doc) => [String(doc.employeeId), doc]));
    const rows = [];
    for (const employee of employees) {
      const snapshot = await computePayroll(employee, month);
      const doc = byEmployee.get(String(employee._id));
      rows.push({
        ...snapshot,
        employee: {
          _id: employee._id,
          name: employee.name,
          employeeId: employee.employeeId,
          designation: employee.designation,
          department: employee.department,
          salaryTemplate: employee.salaryTemplate,
          status: employee.status,
        },
        payrollId: doc?._id || null,
        receiptUrl: doc?.receiptUrl || '',
        receiptName: doc?.receiptName || '',
        uploadedAt: doc?.uploadedAt || null,
        paymentStatus: doc?.status || 'Pending',
      });
    }
    res.json({ month, rows });
  } catch (error) {
    next(error);
  }
});

router.post('/:employeeId/receipt', requireAdmin, upload.single('receipt'), async (req, res, next) => {
  try {
    const employee = await User.findOne({ _id: req.params.employeeId, role: 'employee' });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    if (!req.file) return res.status(400).json({ message: 'Attach a salary receipt image or PDF' });
    const month = normalizeMonth(req.body.month);
    const snapshot = await computePayroll(employee, month);
    const payroll = await Payroll.findOne({ employeeId: employee._id, month }) || new Payroll({ employeeId: employee._id, month });
    Object.assign(payroll, payrollFields(snapshot));
    payroll.receiptUrl = `/uploads/${req.file.filename}`;
    payroll.receiptName = req.file.originalname || 'salary-receipt';
    payroll.uploadedAt = new Date();
    payroll.uploadedBy = req.user.id;
    await payroll.save();
    res.json({ payroll });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', requireAdmin, async (req, res, next) => {
  try {
    if (!['Pending', 'Processing', 'Paid'].includes(req.body.status)) {
      return res.status(400).json({ message: 'Invalid payment status' });
    }
    const payroll = await Payroll.findById(req.params.id);
    if (!payroll) return res.status(404).json({ message: 'Salary record not found' });
    payroll.status = req.body.status;
    await payroll.save();
    res.json({ payroll });
  } catch (error) {
    next(error);
  }
});

export default router;
