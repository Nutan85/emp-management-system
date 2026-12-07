import { Router } from 'express';
import Attendance from '../models/Attendance.js';
import User from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  formatDuration,
  formatTime,
  isLatePunch,
  parseDateInput,
  parseTimeOnDate,
  startOfDay,
  toDateKey,
} from '../utils/time.js';

const router = Router();
router.use(requireAuth);

async function rollCall(dateStr) {
  const day = parseDateInput(dateStr);
  const next = new Date(day);
  next.setDate(next.getDate() + 1);
  const employees = await User.find({ role: 'employee', status: 'Active' }).sort({ name: 1 });
  const logs = await Attendance.find({ date: { $gte: day, $lt: next } });
  const byEmployee = new Map(logs.map((log) => [String(log.employeeId), log]));
  const rows = employees.map((employee) => {
    const attendance = byEmployee.get(String(employee._id)) || null;
    return {
      employee,
      attendance,
      status: attendance?.status || 'Absent',
    };
  });
  const count = (status) => rows.filter((row) => row.status === status).length;
  return {
    date: toDateKey(day),
    stats: {
      total: rows.length,
      present: count('Present'),
      absent: count('Absent'),
      halfDay: count('Half Day'),
      late: count('Late Commers'),
      onLeave: count('On Leave'),
    },
    rows,
  };
}

router.get('/', requireAdmin, async (req, res, next) => {
  try {
    res.json(await rollCall(req.query.date));
  } catch (error) {
    next(error);
  }
});

router.get('/me', async (req, res, next) => {
  try {
    if (req.user.role !== 'employee') return res.status(403).json({ message: 'Employee access required' });
    const logs = await Attendance.find({ employeeId: req.user.id }).sort({ date: -1 }).limit(45);
    const today = logs.find((log) => toDateKey(log.date) === toDateKey(new Date())) || null;
    res.json({ today, logs });
  } catch (error) {
    next(error);
  }
});

router.get('/logs/:employeeId', requireAdmin, async (req, res, next) => {
  try {
    const employee = await User.findById(req.params.employeeId);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    const logs = await Attendance.find({ employeeId: employee._id }).sort({ date: -1 }).limit(60);
    res.json({ employee, logs });
  } catch (error) {
    next(error);
  }
});

router.post('/punch', upload.single('snapshot'), async (req, res, next) => {
  try {
    if (req.user.role !== 'employee') return res.status(403).json({ message: 'Employee access required' });
    const action = req.body.action === 'out' ? 'out' : 'in';
    if (!req.file) return res.status(400).json({ message: 'A webcam snapshot is required to mark attendance' });
    if (!req.file.mimetype.startsWith('image/')) {
      return res.status(400).json({ message: 'Snapshot must be an image' });
    }

    const day = startOfDay();
    const capturedAt = new Date();
    const stamp = formatTime(capturedAt);
    const snapshotUrl = `/uploads/${req.file.filename}`;
    const location = String(req.body.location || '').trim().slice(0, 180) || 'Location unavailable';
    let record = await Attendance.findOne({ employeeId: req.user.id, date: day });

    if (action === 'in') {
      if (record?.punchInTime) return res.status(400).json({ message: 'You have already punched in today' });
      if (record?.status === 'On Leave') {
        return res.status(400).json({ message: 'You are marked on leave today' });
      }
      const status = isLatePunch(day, stamp) ? 'Late Commers' : 'Present';
      if (!record) {
        record = new Attendance({ employeeId: req.user.id, date: day });
      }
      record.punchInTime = stamp;
      record.punchInAt = capturedAt;
      record.punchInLocation = location;
      record.snapshotUrl = snapshotUrl;
      record.status = status;
      record.breakHours = '00h 00m';
      await record.save();
      return res.json({ attendance: record, message: `Punched in at ${stamp}` });
    }

    if (!record?.punchInTime) return res.status(400).json({ message: 'Punch in before punching out' });
    if (record.punchOutTime) return res.status(400).json({ message: 'You have already punched out today' });

    const start = parseTimeOnDate(day, record.punchInTime);
    const end = parseTimeOnDate(day, stamp);
    const totalHours = start && end ? formatDuration(end - start) : '00h 00m';
    const minutes = start && end ? Math.round((end - start) / 60000) : 0;
    record.punchOutTime = stamp;
    record.punchOutAt = capturedAt;
    record.punchOutLocation = location;
    record.punchOutSnapshotUrl = snapshotUrl;
    record.totalHours = totalHours;
    record.breakHours = minutes >= 300 ? '00h 30m' : '00h 00m';
    if (minutes > 0 && minutes < 300 && record.status !== 'On Leave') record.status = 'Half Day';
    await record.save();
    res.json({ attendance: record, message: `Punched out at ${stamp}` });
  } catch (error) {
    next(error);
  }
});

router.post('/remark', requireAdmin, async (req, res, next) => {
  try {
    const text = String(req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Remark text is required' });
    const day = parseDateInput(req.body.date);
    const employee = await User.findById(req.body.employeeId);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    const admin = await User.findById(req.user.id);
    let record = await Attendance.findOne({ employeeId: employee._id, date: day });
    if (!record) {
      record = new Attendance({
        employeeId: employee._id,
        date: day,
        status: 'Absent',
        totalHours: '00h 00m',
        breakHours: '00h 00m',
      });
    }
    record.remarks.push({ text, authorName: admin?.name || 'Admin' });
    await record.save();
    res.json({ attendance: record });
  } catch (error) {
    next(error);
  }
});

router.post('/mark-all', requireAdmin, async (req, res, next) => {
  try {
    const day = parseDateInput(req.body.date);
    const employees = await User.find({ role: 'employee', status: 'Active' });
    for (const employee of employees) {
      const existing = await Attendance.findOne({ employeeId: employee._id, date: day });
      if (existing?.status === 'On Leave') continue;
      if (!existing) {
        await Attendance.create({
          employeeId: employee._id,
          date: day,
          status: 'Present',
          punchInTime: '09:00 AM',
          punchOutTime: '06:00 PM',
          totalHours: '09h 00m',
          breakHours: '00h 30m',
        });
        continue;
      }
      existing.status = 'Present';
      if (!existing.punchInTime) existing.punchInTime = '09:00 AM';
      if (!existing.punchOutTime) {
        existing.punchOutTime = '06:00 PM';
        existing.totalHours = '09h 00m';
        existing.breakHours = '00h 30m';
      }
      await existing.save();
    }
    res.json(await rollCall(toDateKey(day)));
  } catch (error) {
    next(error);
  }
});

export default router;
