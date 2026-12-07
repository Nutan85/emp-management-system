import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import AdminLayout from "./components/AdminLayout";
import EmployeeLayout from "./components/EmployeeLayout";
import PortalSelect from "./pages/PortalSelect";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminAttendance from "./pages/admin/Attendance";
import AdminEmployees from "./pages/admin/Employees";
import AdminReports from "./pages/admin/Reports";
import AdminTasks from "./pages/admin/Tasks";
import AdminLeaves from "./pages/admin/Leaves";
import AdminExpenses from "./pages/admin/Expenses";
import AdminAdvances from "./pages/admin/Advances";
import MasterPage from "./pages/admin/Master";
import EmployeeHome from "./pages/employee/Home";
import EmployeeAttendance from "./pages/employee/Attendance";
import EmployeeTasks from "./pages/employee/Tasks";
import EmployeeLeaves from "./pages/employee/Leaves";
import EmployeeExpenses from "./pages/employee/Expenses";
import EmployeeAdvancePayment from "./pages/employee/AdvancePayment";
import EmployeePayment from "./pages/employee/Payment";

function Gate({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#0A0E1A] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-teal-300" />
          <p className="text-sm text-slate-300">Opening KP Industries</p>
        </div>
      </div>
    );
  }
  if (!user)
    return (
      <Navigate
        to={role === "admin" ? "/admin/login" : "/employee/login"}
        replace
      />
    );
  if (user.role !== role)
    return (
      <Navigate to={user.role === "admin" ? "/admin" : "/employee"} replace />
    );
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PortalSelect />} />
      <Route path="/admin/login" element={<Login portal="admin" />} />
      <Route path="/employee/login" element={<Login portal="employee" />} />
      <Route
        path="/admin"
        element={
          <Gate role="admin">
            <AdminLayout />
          </Gate>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="attendance" element={<AdminAttendance />} />
        <Route path="employees" element={<AdminEmployees />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="leaves" element={<AdminLeaves />} />
        <Route path="expenses" element={<AdminExpenses />} />
        <Route path="advances" element={<AdminAdvances />} />
        <Route path="tasks" element={<AdminTasks />} />
        <Route path="manage/:type" element={<MasterPage />} />
      </Route>
      <Route
        path="/employee"
        element={
          <Gate role="employee">
            <EmployeeLayout />
          </Gate>
        }
      >
        <Route index element={<EmployeeHome />} />
        <Route path="attendance" element={<EmployeeAttendance />} />
        <Route path="tasks" element={<EmployeeTasks />} />
        <Route path="leave" element={<EmployeeLeaves />} />
        <Route path="leaves" element={<EmployeeLeaves />} />
        <Route path="expenses" element={<EmployeeExpenses />} />
        <Route path="advance-payment" element={<EmployeeAdvancePayment />} />
        <Route path="payment" element={<EmployeePayment />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
