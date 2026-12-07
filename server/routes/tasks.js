import { Router } from 'express';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { parseDateInput } from '../utils/time.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { employeeId: req.user.id };
    if (req.query.priority && req.query.priority !== 'All') filter.priority = req.query.priority;
    if (req.query.status && req.query.status !== 'All') filter.status = req.query.status;
    const tasks = await Task.find(filter)
      .populate('employeeId', 'name employeeId designation')
      .sort({ dueDate: 1 });
    const all = req.user.role === 'admin'
      ? await Task.find()
      : await Task.find({ employeeId: req.user.id });
    const summary = {
      total: all.length,
      pending: all.filter((task) => task.status === 'Pending').length,
      inProgress: all.filter((task) => task.status === 'In-progress').length,
      completed: all.filter((task) => task.status === 'Completed').length,
    };
    res.json({ tasks, summary });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const title = String(req.body.title || '').trim();
    const detail = String(req.body.detail || '').trim();
    if (!title) return res.status(400).json({ message: 'Task title is required' });
    const employee = await User.findOne({ _id: req.body.employeeId, role: 'employee' });
    if (!employee) return res.status(400).json({ message: 'Assign the task to an employee' });
    if (!['Urgent', 'Normal', 'Low'].includes(req.body.priority)) {
      return res.status(400).json({ message: 'Choose a priority' });
    }
    const task = await Task.create({
      employeeId: employee._id,
      title,
      detail,
      priority: req.body.priority,
      status: 'Pending',
      dueDate: parseDateInput(req.body.dueDate),
    });
    const populated = await task.populate('employeeId', 'name employeeId designation');
    res.status(201).json({ task: populated });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const owns = String(task.employeeId) === String(req.user.id);
    if (req.user.role !== 'admin' && !owns) return res.status(403).json({ message: 'You can update only your tasks' });
    if (req.body.status) {
      if (!['Completed', 'Pending', 'In-progress'].includes(req.body.status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      task.status = req.body.status;
    }
    if (req.user.role === 'admin') {
      if (req.body.title) task.title = String(req.body.title).trim();
      if (req.body.detail !== undefined) task.detail = String(req.body.detail).trim();
      if (req.body.priority && ['Urgent', 'Normal', 'Low'].includes(req.body.priority)) task.priority = req.body.priority;
      if (req.body.dueDate) task.dueDate = parseDateInput(req.body.dueDate);
    }
    await task.save();
    const populated = await task.populate('employeeId', 'name employeeId designation');
    res.json({ task: populated });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

export default router;
