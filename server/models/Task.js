import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    detail: { type: String, default: '', trim: true },
    priority: { type: String, enum: ['Urgent', 'Normal', 'Low'], default: 'Normal' },
    status: { type: String, enum: ['Completed', 'Pending', 'In-progress'], default: 'Pending' },
    dueDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Task', taskSchema);
