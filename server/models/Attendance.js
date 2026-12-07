import mongoose from 'mongoose';

const remarkSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    authorName: { type: String, default: 'Admin' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const attendanceSchema = new mongoose.Schema(
  {
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    punchInTime: { type: String, default: '' },
    punchOutTime: { type: String, default: '' },
    snapshotUrl: { type: String, default: '' },
    punchOutSnapshotUrl: { type: String, default: '' },
    punchInLocation: { type: String, default: '' },
    punchOutLocation: { type: String, default: '' },
    punchInAt: { type: Date },
    punchOutAt: { type: Date },
    totalHours: { type: String, default: '' },
    breakHours: { type: String, default: '00h 00m' },
    status: {
      type: String,
      enum: ['Present', 'Absent', 'Half Day', 'Late Commers', 'On Leave'],
      default: 'Present',
    },
    remarks: [remarkSchema],
  },
  { timestamps: true }
);

attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);
