import { Router } from 'express';
import Leave from '../models/Leave.js';
import Attendance from '../models/Attendance.js';
import User from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { eachDay, parseDateInput } from '../utils/time.js';
import { leaveDays, summarizeLeaves } from '../utils/leaveBalance.js';

const router = Router();
router.use(requireAuth);

const TYPES = ['Casual Leave', 'Sick Leave', 'Comp Off', 'Earned Leave'];

router.get('/', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { employeeId: req.user.id };
    const leaves = await Leave.find(filter).populate('employeeId', 'name employeeId designation department').sort({ createdAt: -1 });
    const balances = req.user.role === 'employee' ? summarizeLeaves(leaves) : [];
    res.json({ leaves, balances });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    if (req.user.role !== 'employee') return res.status(403).json({ message: 'Employees submit leave requests' });
    const leaveType = req.body.leaveType;
    const reason = String(req.body.reason || '').trim();
    if (!TYPES.includes(leaveType)) return res.status(400).json({ message: 'Choose a valid leave type' });
    if (!reason) return res.status(400).json({ message: 'Reason is required' });
    const startDate = parseDateInput(req.body.startDate);
    const endDate = parseDateInput(req.body.endDate);
    if (endDate < startDate) return res.status(400).json({ message: 'End date cannot be before the start date' });
    const days = leaveDays(startDate, endDate);
    if (days > 31) return res.status(400).json({ message: 'Leave cannot exceed 31 days' });
    const prior = await Leave.find({ employeeId: req.user.id, status: 'Approved' });
    const balance = summarizeLeaves(prior).find((item) => item.type === leaveType);
    if (days > balance.remaining) {
      return res.status(400).json({
        message: `${leaveType} has ${balance.remaining} day${balance.remaining === 1 ? '' : 's'} left. This request is ${days} day${days === 1 ? '' : 's'}.`,
      });
    }
    const leave = await Leave.create({
      employeeId: req.user.id,
      leaveType,
      startDate,
      endDate,
      reason,
      status: 'Pending',
    });
    res.status(201).json({ leave });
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
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave request not found' });
    const admin = await User.findById(req.user.id);
    leave.status = status;
    leave.remark = remark;
    leave.remarkBy = remark ? admin?.name || 'Admin' : '';
    leave.decidedAt = new Date();
    await leave.save();
    if (status === 'Approved') {
      for (const day of eachDay(leave.startDate, leave.endDate)) {
        const existing = await Attendance.findOne({ employeeId: leave.employeeId, date: day });
        if (existing?.punchInTime) continue;
        await Attendance.findOneAndUpdate(
          { employeeId: leave.employeeId, date: day },
          { $set: { status: 'On Leave', totalHours: '00h 00m', breakHours: '00h 00m' } },
          { upsert: true }
        );
      }
    }
    const populated = await leave.populate('employeeId', 'name employeeId designation department');
    res.json({ leave: populated });
  } catch (error) {
    next(error);
  }
});

export default router;
