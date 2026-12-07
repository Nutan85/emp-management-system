import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['employee', 'admin'], default: 'employee' },
    designation: { type: String, default: 'SERVICE ENGINEER', trim: true },
    phone: { type: String, default: '', trim: true },
    balance: { type: Number, default: 0 },
    salary: { type: Number, default: 0 },
    oldBalance: { type: Number, default: 0 },
    loan: { type: Number, default: 0 },
    deduction: { type: Number, default: 0 },
    branch: { type: String, default: 'Mumbai HQ', trim: true },
    department: { type: String, default: 'Engineering', trim: true },
    salaryTemplate: { type: String, default: 'Standard Monthly', trim: true },
    biometricDevice: { type: String, default: 'BIO-MUM-01', trim: true },
    status: { type: String, enum: ['Active', 'Pending', 'Inactive'], default: 'Active' },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        return ret;
      },
    },
  }
);

export function netBalance({ salary = 0, oldBalance = 0, loan = 0, deduction = 0 }) {
  return Number(salary) + Number(oldBalance) - Number(loan) - Number(deduction);
}

export default mongoose.model('User', userSchema);
