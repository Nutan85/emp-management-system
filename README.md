# KP Industries EMS

Employee management system for **KP Industries** (KP Technologies). Separate employee and admin portals, camera-verified attendance, leave, expense claims, tasks, payroll summaries, and master data.

## Test logins

These accounts are created automatically the first time the API starts.

| Portal | Email | Password |
| --- | --- | --- |
| Admin | `admin@kpindustries.com` | `Admin@123` |
| Employee | `employee@kpindustries.com` | `Employee@123` |

`rohan.mehta@kpindustries.com` signs in as the same employee (Rohan Mehta).

Open [http://localhost:5173](http://localhost:5173) and choose **Employee Portal** or **Admin Portal**.

## Run

Requires Node.js 18+.

```bash
npm run install:all
npm run dev
```

- App: http://localhost:5173
- API: http://localhost:5000

If MongoDB is running at `mongodb://127.0.0.1:27017`, data is stored in the `kp_industries` database. Otherwise the API starts an in-memory database so the first run still works. In-memory data clears when the API process stops.

Copy `server/.env.example` to `server/.env` to set `PORT`, `MONGO_URI`, or `JWT_SECRET`.

## What you can do

**Employee:** punch in and out with a webcam snapshot, update tasks, apply for leave, upload an image or PDF receipt (max 5MB).

**Admin:** payroll dashboard (net payable is calculated from staff salary, old balance, loans, and deductions), attendance with View Logs, Add Remark, and Mark All, employee directory, filtered reports, task board, leave and expense approvals, and Manage masters (branch, department, biometric device, rules, timings, holidays, templates, and settings).
