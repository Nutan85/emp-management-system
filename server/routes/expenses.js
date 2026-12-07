import { Router } from 'express';
import Expense from '../models/Expense.js';
import User from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { EXPENSE_OPEN_DAYS, SPECIAL_APPROVAL_CODE, expenseAgeDays } from '../utils/expensePolicy.js';

const router = Router();
router.use(requireAuth);

const CATEGORIES = ['Travel', 'Food', 'Supplies', 'Loan', 'Other'];

router.get('/', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { employeeId: req.user.id };
    const expenses = await Expense.find(filter)
      .populate('employeeId', 'name employeeId designation department')
      .sort({ createdAt: -1 });
    res.json({ expenses });
  } catch (error) {
    next(error);
  }
});

router.post('/', upload.single('receipt'), async (req, res, next) => {
  try {
    if (req.user.role !== 'employee') return res.status(403).json({ message: 'Employees submit expense claims' });
    const category = req.body.category;
    const amount = Number(req.body.amount);
    const description = String(req.body.description || '').trim();
    if (!CATEGORIES.includes(category)) return res.status(400).json({ message: 'Choose a valid category' });
    if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ message: 'Enter a valid amount' });
    if (!description) return res.status(400).json({ message: 'Description is required' });
    if (!req.file) return res.status(400).json({ message: 'Attach a receipt image or PDF' });
    if (!req.body.expenseDate) return res.status(400).json({ message: 'Bill date is required' });
    const age = expenseAgeDays(req.body.expenseDate);
    if (age < 0) return res.status(400).json({ message: 'Bill date cannot be in the future' });
    const needsApproval = age > EXPENSE_OPEN_DAYS;
    const approvalCode = String(req.body.approvalCode || '').trim();
    if (needsApproval && approvalCode !== SPECIAL_APPROVAL_CODE) {
      return res.status(400).json({
        message: 'Bills older than 2 days need an admin special approval code before they can be submitted.',
        needsApproval: true,
      });
    }
    const expense = await Expense.create({
      employeeId: req.user.id,
      category,
      amount,
      description,
      expenseDate: req.body.expenseDate,
      specialApproval: needsApproval,
      receiptFileUrl: `/uploads/${req.file.filename}`,
      status: 'Pending',
    });
    res.status(201).json({ expense });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', requireAdmin, async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const remark = String(req.body.remark || '').trim();
    if (status === 'Rejected' && !remark) {
      return res.status(400).json({ message: 'Add a remark explaining the rejection' });
    }
    const expense = await Expense.findById(req.params.id).populate(
      'employeeId',
      'name employeeId designation department'
    );
    if (!expense) return res.status(404).json({ message: 'Expense claim not found' });
    const admin = await User.findById(req.user.id);
    expense.status = status;
    expense.remark = remark;
    expense.remarkBy = remark ? admin?.name || 'Admin' : '';
    expense.decidedAt = new Date();
    await expense.save();
    res.json({ expense });
  } catch (error) {
    next(error);
  }
});

export default router;
