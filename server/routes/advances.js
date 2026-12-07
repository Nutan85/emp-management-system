import { Router } from 'express';
import AdvancePayment from '../models/AdvancePayment.js';
import User from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { parseDateInput } from '../utils/time.js';

const router = Router();
router.use(requireAuth);

function summarize(advances) {
  const summary = {
    approvedTotal: 0,
    pendingTotal: 0,
    approvedCount: 0,
    pendingCount: 0,
    rejectedCount: 0,
    monthlyInstallment: 0,
  };
  for (const advance of advances) {
    if (advance.status === 'Approved') {
      summary.approvedCount += 1;
      summary.approvedTotal += Number(advance.amount) || 0;
      summary.monthlyInstallment += Number(advance.installmentAmount) || 0;
    } else if (advance.status === 'Pending') {
      summary.pendingCount += 1;
      summary.pendingTotal += Number(advance.amount) || 0;
    } else {
      summary.rejectedCount += 1;
    }
  }
  summary.approvedTotal = Math.round(summary.approvedTotal);
  summary.pendingTotal = Math.round(summary.pendingTotal);
  summary.monthlyInstallment = Math.round(summary.monthlyInstallment);
  summary.outstanding = summary.approvedTotal;
  return summary;
}

router.get('/', async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const filter = isAdmin ? {} : { employeeId: req.user.id };
    const advances = await AdvancePayment.find(filter)
      .populate('employeeId', 'name employeeId designation department')
      .sort({ createdAt: -1 });
    const profile = isAdmin ? null : await User.findById(req.user.id).select('loan deduction salary');
    res.json({
      advances,
      summary: summarize(advances),
      profile: profile
        ? { loan: profile.loan || 0, deduction: profile.deduction || 0, salary: profile.salary || 0 }
        : null,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    if (req.user.role !== 'employee') {
      return res.status(403).json({ message: 'Employees submit advance requests' });
    }
    const amount = Number(req.body.amount);
    const reason = String(req.body.reason || '').trim();
    const installments = Number(req.body.installments);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Enter a valid advance amount' });
    }
    if (!reason) return res.status(400).json({ message: 'Reason is required' });
    if (!Number.isInteger(installments) || installments < 1 || installments > 36) {
      return res.status(400).json({ message: 'Repayment installments must be between 1 and 36' });
    }
    if (!req.body.requiredDate) return res.status(400).json({ message: 'Required date is required' });
    const requiredDate = parseDateInput(req.body.requiredDate);

    const advance = await AdvancePayment.create({
      employeeId: req.user.id,
      amount,
      reason,
      installments,
      installmentAmount: Math.ceil(amount / installments),
      requiredDate,
      status: 'Pending',
    });
    res.status(201).json({ advance });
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
    const advance = await AdvancePayment.findById(req.params.id);
    if (!advance) return res.status(404).json({ message: 'Advance request not found' });
    const admin = await User.findById(req.user.id);
    advance.status = status;
    advance.remark = remark;
    advance.remarkBy = admin?.name || 'Admin';
    advance.decidedAt = new Date();
    await advance.save();
    const populated = await advance.populate('employeeId', 'name employeeId designation department');
    res.json({ advance: populated });
  } catch (error) {
    next(error);
  }
});

export default router;
