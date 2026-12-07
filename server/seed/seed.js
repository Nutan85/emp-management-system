import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Expense from "../models/Expense.js";
import Task from "../models/Task.js";
import Master from "../models/Master.js";
import AdvancePayment from "../models/AdvancePayment.js";
import Payroll from "../models/Payroll.js";
import { computePayroll } from "../utils/payroll.js";
import { startOfDay } from "../utils/time.js";

export const DEFAULT_ACCOUNTS = [
  {
    employeeId: "10000",
    name: "KP Admin",
    email: "admin@kpindustries.com",
    password: "Admin@123",
    role: "admin",
    designation: "ADMIN",
    phone: "02240001000",
    balance: 0,
    salary: 0,
    oldBalance: 0,
    loan: 0,
    deduction: 0,
    branch: "Mumbai HQ",
    department: "Administration",
    salaryTemplate: "Standard Monthly",
    biometricDevice: "BIO-MUM-01",
    status: "Active",
  },
  {
    employeeId: "10001",
    name: "Tanushri Raut",
    email: "employee@kpindustries.com",
    password: "Employee@123",
    role: "employee",
    designation: "DESIGN ENGINEER",
    phone: "9876543210",
    salary: 72000,
    oldBalance: 4000,
    loan: 8000,
    deduction: 6000,
    balance: 62000,
    branch: "Mumbai HQ",
    department: "Engineering",
    salaryTemplate: "Engineering Monthly",
    biometricDevice: "BIO-MUM-01",
    status: "Active",
  },
];

const STAFF = [
  {
    employeeId: "10002",
    name: "Priya Sharma",
    email: "priya.sharma@kpindustries.com",
    designation: "SERVICE ENGINEER",
    phone: "9876501002",
    salary: 48000,
    oldBalance: 2500,
    loan: 0,
    deduction: 4000,
    balance: 46500,
    branch: "Mumbai HQ",
    department: "Field Service",
    salaryTemplate: "Field Monthly",
    biometricDevice: "BIO-MUM-02",
    status: "Active",
  },
  {
    employeeId: "10003",
    name: "Amit Patel",
    email: "amit.patel@kpindustries.com",
    designation: "SERVICE ENGINEER",
    phone: "9876501003",
    salary: 45000,
    oldBalance: 1232,
    loan: 12000,
    deduction: 5000,
    balance: 29232,
    branch: "Pune Plant",
    department: "Field Service",
    salaryTemplate: "Field Monthly",
    biometricDevice: "BIO-PUN-01",
    status: "Active",
  },
  {
    employeeId: "10004",
    name: "Neha Kapoor",
    email: "neha.kapoor@kpindustries.com",
    designation: "HR EXECUTIVE",
    phone: "9876501004",
    salary: 38000,
    oldBalance: 2000,
    loan: 0,
    deduction: 3500,
    balance: 36500,
    branch: "Mumbai HQ",
    department: "Human Resources",
    salaryTemplate: "Standard Monthly",
    biometricDevice: "BIO-MUM-01",
    status: "Active",
  },
  {
    employeeId: "10005",
    name: "Vikram Singh",
    email: "vikram.singh@kpindustries.com",
    designation: "ACCOUNTS EXECUTIVE",
    phone: "9876501005",
    salary: 52000,
    oldBalance: 1500,
    loan: 0,
    deduction: 3500,
    balance: 50000,
    branch: "Mumbai HQ",
    department: "Accounts",
    salaryTemplate: "Standard Monthly",
    biometricDevice: "BIO-MUM-01",
    status: "Active",
  },
  {
    employeeId: "10006",
    name: "Anjali Desai",
    email: "anjali.desai@kpindustries.com",
    designation: "DESIGN ENGINEER",
    phone: "9876501006",
    salary: 55000,
    oldBalance: 1500,
    loan: 0,
    deduction: 3000,
    balance: 53500,
    branch: "Pune Plant",
    department: "Engineering",
    salaryTemplate: "Engineering Monthly",
    biometricDevice: "BIO-PUN-01",
    status: "Active",
  },
  {
    employeeId: "10007",
    name: "Karan Joshi",
    email: "karan.joshi@kpindustries.com",
    designation: "SERVICE ENGINEER",
    phone: "9876501007",
    salary: 0,
    oldBalance: 0,
    loan: 0,
    deduction: 0,
    balance: 0,
    branch: "Ahmedabad",
    department: "Field Service",
    salaryTemplate: "Trainee Stipend",
    biometricDevice: "BIO-AMD-01",
    status: "Pending",
  },
  {
    employeeId: "10008",
    name: "Sneha Iyer",
    email: "sneha.iyer@kpindustries.com",
    designation: "DESIGN ENGINEER",
    phone: "9876501008",
    salary: 0,
    oldBalance: 0,
    loan: 0,
    deduction: 0,
    balance: 0,
    branch: "Mumbai HQ",
    department: "Engineering",
    salaryTemplate: "Engineering Monthly",
    biometricDevice: "BIO-MUM-01",
    status: "Inactive",
  },
];

const MASTERS = [
  ["branch", "Mumbai HQ", "MUM", "Head office, Andheri East"],
  ["branch", "Pune Plant", "PUN", "Manufacturing and design floor"],
  ["branch", "Ahmedabad", "AMD", "Western region service desk"],
  ["department", "Engineering", "ENG", "Design and project engineering"],
  ["department", "Field Service", "FLD", "On-site commissioning"],
  ["department", "Human Resources", "HR", "People operations"],
  ["department", "Accounts", "ACC", "Payroll and expenses"],
  ["department", "Administration", "ADM", "Company administration"],
  ["biometric-device", "Andheri Gate", "BIO-MUM-01", "Main reception device"],
  [
    "biometric-device",
    "Andheri Shop Floor",
    "BIO-MUM-02",
    "Service bay device",
  ],
  ["biometric-device", "Pune Plant Gate", "BIO-PUN-01", "Plant entry device"],
  ["biometric-device", "Ahmedabad Desk", "BIO-AMD-01", "Branch device"],
  [
    "rules",
    "Grace Period",
    "GRACE-10",
    "10 minutes after 09:00 AM is still on time",
  ],
  [
    "rules",
    "Half Day Threshold",
    "HALF-4",
    "Less than 5 worked hours is a half day",
  ],
  ["rules", "Full Day", "FULL-8", "Standard day is 09:00 AM to 06:00 PM"],
  ["timings", "General Shift", "GEN", "09:00 AM – 06:00 PM"],
  ["timings", "Shift A", "SH-A", "08:00 AM – 05:00 PM"],
  ["public-holiday", "Republic Day", "26-JAN", "26 January"],
  ["public-holiday", "Independence Day", "15-AUG", "15 August"],
  ["public-holiday", "Diwali", "DIWALI", "Company-wide holiday"],
  [
    "exception-day",
    "Inventory Saturday",
    "INV-SAT",
    "Working Saturday for stores",
  ],
  [
    "exception-day",
    "Quarterly Offsite",
    "OFFSITE",
    "All-hands offsite, attendance waived",
  ],
  [
    "salary-template",
    "Standard Monthly",
    "SAL-STD",
    "Monthly payroll with standard deductions",
  ],
  [
    "salary-template",
    "Engineering Monthly",
    "SAL-ENG",
    "Engineering band with project allowance",
  ],
  [
    "salary-template",
    "Field Monthly",
    "SAL-FLD",
    "Field band with travel allowance",
  ],
  [
    "salary-template",
    "Trainee Stipend",
    "SAL-TRN",
    "Stipend until confirmation",
  ],
  [
    "leave-template",
    "Standard Leave",
    "LV-STD",
    "Casual 12 · Sick 8 · Comp Off 4 · Earned 15",
  ],
  [
    "leave-template",
    "Shop Floor Leave",
    "LV-SHOP",
    "Casual 8 · Sick 8 · Earned 12",
  ],
  ["job-work-item", "Panel Assembly", "JW-PAN", "Control panel assembly"],
  [
    "job-work-item",
    "Site Commissioning",
    "JW-COM",
    "On-site commissioning and handover",
  ],
  ["job-work-item", "CAD Drafting", "JW-CAD", "Fabrication drawings"],
  [
    "super-groups",
    "Engineering Group",
    "SG-ENG",
    "Design, CAD, and project engineers",
  ],
  [
    "super-groups",
    "Services Group",
    "SG-SVC",
    "Field service and commissioning",
  ],
  ["settings", "Company Name", "ORG-NAME", "KP Industries"],
  ["settings", "Legal Entity", "ORG-LEGAL", "KP Technologies Pvt. Ltd."],
  ["settings", "Payroll Cycle", "PAY-CYCLE", "Monthly"],
  ["settings", "HR Desk", "HR-MAIL", "hr@kpindustries.com"],
];

function dayOffset(offset) {
  const date = startOfDay(new Date());
  date.setDate(date.getDate() + offset);
  return date;
}

function punchFor(status) {
  if (status === "Present")
    return {
      in: "09:02 AM",
      out: "06:05 PM",
      total: "09h 03m",
      brk: "00h 30m",
    };
  if (status === "Late Commers")
    return {
      in: "09:46 AM",
      out: "06:18 PM",
      total: "08h 32m",
      brk: "00h 30m",
    };
  if (status === "Half Day")
    return {
      in: "09:12 AM",
      out: "01:42 PM",
      total: "04h 30m",
      brk: "00h 00m",
    };
  return { in: "", out: "", total: "00h 00m", brk: "00h 00m" };
}

async function createEmployee(record, password = "Employee@123") {
  const existing = await User.findOne({
    $or: [{ email: record.email }, { employeeId: record.employeeId }],
  });
  if (existing) return existing;
  return User.create({
    ...record,
    role: "employee",
    password: await bcrypt.hash(password, 10),
  });
}

export async function ensureDefaultAccounts() {
  for (const account of DEFAULT_ACCOUNTS) {
    const { password, ...rest } = account;
    const hashed = await bcrypt.hash(password, 10);
    const existing = await User.findOne({
      $or: [{ email: account.email }, { employeeId: account.employeeId }],
    });
    if (!existing) {
      await User.create({ ...rest, password: hashed });
      continue;
    }
    existing.email = account.email;
    existing.password = hashed;
    existing.role = account.role;
    existing.employeeId = account.employeeId;
    existing.status = "Active";
    if (!existing.name) existing.name = account.name;
    await existing.save();
  }
}

async function seedStaff() {
  for (const person of STAFF) {
    await createEmployee(person);
  }
}

async function seedMasters() {
  if ((await Master.countDocuments()) > 0) return;
  await Master.insertMany(
    MASTERS.map(([type, name, code, description]) => ({
      type,
      name,
      code,
      description,
      isActive: true,
    })),
  );
}

async function seedAttendance() {
  if ((await Attendance.countDocuments()) > 0) return;
  const people = await User.find({ role: "employee", status: "Active" });
  const byCode = Object.fromEntries(
    people.map((person) => [person.employeeId, person]),
  );
  const today = {
    10001: {
      status: "Present",
      in: "09:05 AM",
      out: "06:12 PM",
      total: "09h 07m",
      brk: "00h 30m",
    },
    10002: {
      status: "Late Commers",
      in: "09:48 AM",
      out: "06:20 PM",
      total: "08h 32m",
      brk: "00h 30m",
    },
    10003: {
      status: "Half Day",
      in: "09:10 AM",
      out: "01:40 PM",
      total: "04h 30m",
      brk: "00h 00m",
    },
    10004: {
      status: "On Leave",
      in: "",
      out: "",
      total: "00h 00m",
      brk: "00h 00m",
    },
    10005: {
      status: "Present",
      in: "08:55 AM",
      out: "06:05 PM",
      total: "09h 10m",
      brk: "00h 30m",
    },
    10006: {
      status: "Absent",
      in: "",
      out: "",
      total: "00h 00m",
      brk: "00h 00m",
    },
  };
  const history = {
    10001: [
      "Present",
      "Present",
      "Late Commers",
      "Present",
      "Present",
      "On Leave",
    ],
    10002: ["Present", "Present", "Present", "Half Day", "Present", "Present"],
    10003: [
      "Late Commers",
      "Present",
      "Absent",
      "Present",
      "Present",
      "Present",
    ],
    10004: [
      "Present",
      "Present",
      "Present",
      "Present",
      "Sick Leave",
      "Present",
    ],
    10005: [
      "Present",
      "On Leave",
      "Present",
      "Present",
      "Late Commers",
      "Present",
    ],
    10006: ["Present", "Half Day", "Present", "Present", "Present", "Absent"],
  };

  const docs = [];
  for (const [code, row] of Object.entries(today)) {
    const employee = byCode[code];
    if (!employee) continue;
    docs.push({
      employeeId: employee._id,
      date: dayOffset(0),
      punchInTime: row.in,
      punchOutTime: row.out,
      totalHours: row.total,
      breakHours: row.brk,
      status: row.status,
      remarks:
        code === "10001"
          ? [
              {
                text: "On site at the Andheri panel room.",
                authorName: "KP Admin",
              },
            ]
          : [],
    });
  }

  for (let offset = 6; offset >= 1; offset -= 1) {
    for (const [code, pattern] of Object.entries(history)) {
      const employee = byCode[code];
      if (!employee) continue;
      const raw = pattern[6 - offset];
      const status = raw === "Sick Leave" ? "On Leave" : raw;
      const times = punchFor(status);
      docs.push({
        employeeId: employee._id,
        date: dayOffset(-offset),
        punchInTime: times.in,
        punchOutTime: times.out,
        totalHours: times.total,
        breakHours: times.brk,
        status,
      });
    }
  }
  await Attendance.insertMany(docs);
}

async function seedLeaves() {
  if ((await Leave.countDocuments()) > 0) return;
  const users = await User.find({ role: "employee" });
  const id = (code) => users.find((user) => user.employeeId === code)?._id;
  await Leave.insertMany([
    {
      employeeId: id("10001"),
      leaveType: "Casual Leave",
      startDate: dayOffset(7),
      endDate: dayOffset(8),
      reason: "Family function in Jaipur.",
      status: "Pending",
    },
    {
      employeeId: id("10004"),
      leaveType: "Sick Leave",
      startDate: dayOffset(0),
      endDate: dayOffset(1),
      reason: "Fever and advised rest.",
      status: "Approved",
    },
    {
      employeeId: id("10002"),
      leaveType: "Comp Off",
      startDate: dayOffset(-10),
      endDate: dayOffset(-10),
      reason: "Worked inventory Saturday.",
      status: "Approved",
    },
    {
      employeeId: id("10003"),
      leaveType: "Earned Leave",
      startDate: dayOffset(3),
      endDate: dayOffset(6),
      reason: "Travel overlap with a site shutdown.",
      status: "Rejected",
      remark: "The site shutdown needs coverage that week. Reapply for a later week.",
      remarkBy: "KP Admin",
      decidedAt: new Date(),
    },
    {
      employeeId: id("10005"),
      leaveType: "Earned Leave",
      startDate: dayOffset(14),
      endDate: dayOffset(16),
      reason: "Planned annual leave.",
      status: "Pending",
    },
  ]);
}

async function seedExpenses() {
  if ((await Expense.countDocuments()) > 0) return;
  const users = await User.find({ role: "employee" });
  const id = (code) => users.find((user) => user.employeeId === code)?._id;
  await Expense.insertMany([
    {
      employeeId: id("10001"),
      category: "Travel",
      amount: 2450,
      description: "Cab to Andheri site and return.",
      expenseDate: dayOffset(0),
      status: "Pending",
    },
    {
      employeeId: id("10001"),
      category: "Food",
      amount: 640,
      description: "Client working lunch.",
      expenseDate: dayOffset(-1),
      status: "Pending",
    },
    {
      employeeId: id("10002"),
      category: "Food",
      amount: 860,
      description: "Site team meals.",
      expenseDate: dayOffset(-2),
      status: "Approved",
    },
    {
      employeeId: id("10003"),
      category: "Supplies",
      amount: 5320,
      description: "Replacement connectors and cable ties.",
      expenseDate: dayOffset(-5),
      specialApproval: true,
      status: "Approved",
    },
    {
      employeeId: id("10006"),
      category: "Travel",
      amount: 7800,
      description: "Pune to Mumbai overnight review.",
      expenseDate: dayOffset(-1),
      status: "Approved",
    },
    {
      employeeId: id("10005"),
      category: "Loan",
      amount: 1200,
      description: "Courier of signed payroll packs.",
      expenseDate: dayOffset(-8),
      specialApproval: true,
      status: "Rejected",
      remark: "Courier charges above ₹1,000 need a prior purchase approval.",
      remarkBy: "KP Admin",
      decidedAt: new Date(),
    },
  ]);
}

async function seedAdvances() {
  if ((await AdvancePayment.countDocuments()) > 0) return;
  const users = await User.find({ role: "employee" });
  const id = (code) => users.find((user) => user.employeeId === code)?._id;
  await AdvancePayment.insertMany([
    {
      employeeId: id("10001"),
      amount: 15000,
      reason: "Medical treatment for a family member.",
      installments: 3,
      installmentAmount: 5000,
      requiredDate: dayOffset(-20),
      status: "Approved",
      remark: "Approved. Recovery starts with this payroll cycle.",
      remarkBy: "KP Admin",
      decidedAt: new Date(),
    },
    {
      employeeId: id("10002"),
      amount: 10000,
      reason: "House rent deposit for a new flat.",
      installments: 4,
      installmentAmount: 2500,
      requiredDate: dayOffset(3),
      status: "Pending",
    },
    {
      employeeId: id("10003"),
      amount: 20000,
      reason: "Two-wheeler purchase.",
      installments: 5,
      installmentAmount: 4000,
      requiredDate: dayOffset(-2),
      status: "Rejected",
      remark: "An existing salary loan is still active. Clear it before applying again.",
      remarkBy: "KP Admin",
      decidedAt: new Date(),
    },
  ]);
}

async function seedPayroll() {
  if ((await Payroll.countDocuments()) > 0) return;
  const now = new Date();
  const people = await User.find({ role: "employee", status: "Active", salary: { $gt: 0 } });
  for (const person of people) {
    for (const offset of [2, 1]) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const snapshot = await computePayroll(person, month);
      const { monthLabel, ...fields } = snapshot;
      await Payroll.create({ employeeId: person._id, month, ...fields, status: "Paid" });
    }
  }
}

async function seedTasks() {
  if ((await Task.countDocuments()) > 0) return;
  const users = await User.find({ role: "employee" });
  const id = (code) => users.find((user) => user.employeeId === code)?._id;
  await Task.insertMany([
    {
      employeeId: id("10001"),
      title: "Site drawing review — Andheri plant",
      detail:
        "Check revision C of the LT panel layout before fabrication release.",
      priority: "Urgent",
      status: "In-progress",
      dueDate: dayOffset(1),
    },
    {
      employeeId: id("10001"),
      title: "Update BOM for panel A12",
      detail: "Replace obsolete MCB part numbers and send to stores.",
      priority: "Normal",
      status: "Pending",
      dueDate: dayOffset(4),
    },
    {
      employeeId: id("10002"),
      title: "Commission conveyor VFD",
      detail: "Complete no-load and load trials with the client engineer.",
      priority: "Urgent",
      status: "Pending",
      dueDate: dayOffset(2),
    },
    {
      employeeId: id("10003"),
      title: "Close punch list — Pune line 2",
      detail: "Six open items from yesterday’s walkdown.",
      priority: "Normal",
      status: "In-progress",
      dueDate: dayOffset(3),
    },
    {
      employeeId: id("10006"),
      title: "Issue fabrication drawings",
      detail: "GA and wiring diagrams for the Ahmedabad order.",
      priority: "Low",
      status: "Completed",
      dueDate: dayOffset(-1),
    },
    {
      employeeId: id("10005"),
      title: "Reconcile November expense batch",
      detail: "Match approved claims against the payroll loan ledger.",
      priority: "Normal",
      status: "Pending",
      dueDate: dayOffset(5),
    },
    {
      employeeId: id("10004"),
      title: "Confirm new joiner documents",
      detail: "Karan Joshi is pending ID and bank proof.",
      priority: "Urgent",
      status: "Pending",
      dueDate: dayOffset(1),
    },
  ]);
}

export async function seed() {
  await ensureDefaultAccounts();
  await seedStaff();
  await seedMasters();
  await seedAttendance();
  await seedLeaves();
  await seedExpenses();
  await seedAdvances();
  await seedPayroll();
  await seedTasks();
  console.log("Seed ready.");
  console.log("Admin portal     admin@kpindustries.com / Admin@123");
  console.log("Employee portal  employee@kpindustries.com / Employee@123");
  console.log("Employee alias   rohan@kpindustries.com / Employee@123");
}
