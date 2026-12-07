import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Alert, btnPrimary, inputClass, labelClass } from "../components/ui";
import { useAuth } from "../context/AuthContext";

const COPY = {
  admin: {
    title: "Admin Portal",
    subtitle: "Payroll, attendance, and company masters for KP Industries.",
  },
  employee: {
    title: "Employee Portal",
    subtitle: "Your attendance, tasks, leave, and expense claims.",
  },
};

const EMPTY_SIGNUP = {
  name: "",
  employeeId: "",
  email: "",
  password: "",
  department: "Engineering",
  designation: "SERVICE ENGINEER",
};

export default function Login({ portal }) {
  const copy = COPY[portal];
  const navigate = useNavigate();
  const { user, login, signup } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signupForm, setSignupForm] = useState(EMPTY_SIGNUP);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  if (user?.role === "employee") return <Navigate to="/employee" replace />;

  function switchMode(next) {
    setMode(next);
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const account = await login(email, password, portal);
      navigate(account.role === "admin" ? "/admin" : "/employee");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function createAccount(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const account = await signup(signupForm);
      navigate(account.role === "admin" ? "/admin" : "/employee");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-[#0A0E1A] text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div>
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-400 font-bold text-[#0A0E1A]">
            KP
          </div>
          <p className="mt-10 text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">
            KP Technologies
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            KP Industries
          </h1>
          <p className="mt-4 max-w-md text-slate-300">{copy.subtitle}</p>
        </div>
        <p className="text-sm text-slate-400">
          Secure role-based access for staff and administrators.
        </p>
      </section>
      <section className="flex items-center justify-center bg-[#f4f6fb] px-5 py-12">
        {mode === "login" ? (
          <form
            onSubmit={submit}
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"
          >
            <button
              type="button"
              onClick={() => navigate("/")}
              className="text-xs font-semibold uppercase tracking-wide text-teal-700"
            >
              ← All portals
            </button>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">
              {copy.title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Sign in with your KP Industries account.
            </p>
            {portal === "employee" && (
              <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:text-slate-800"
                >
                  Create account
                </button>
              </div>
            )}
            <div className="mt-6 space-y-4">
              <Alert>{error}</Alert>
              <label className="block">
                <span className={labelClass}>Email</span>
                <input
                  className={inputClass}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  placeholder="Enter your email"
                />
              </label>
              <label className="block">
                <span className={labelClass}>Password</span>
                <input
                  className={inputClass}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  placeholder="Password"
                />
              </label>
              <button
                className={`${btnPrimary} w-full`}
                disabled={busy}
                type="submit"
              >
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </div>
            {portal === "employee" && (
              <p className="mt-5 text-center text-sm text-slate-500">
                New employee?{" "}
                <button
                  type="button"
                  className="font-semibold text-teal-700"
                  onClick={() => switchMode("signup")}
                >
                  Sign up and create your account
                </button>
              </p>
            )}
          </form>
        ) : (
          <form
            onSubmit={createAccount}
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"
          >
            <button
              type="button"
              onClick={() => navigate("/")}
              className="text-xs font-semibold uppercase tracking-wide text-teal-700"
            >
              ← All portals
            </button>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">
              Create employee account
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Register with your company details to open the employee portal.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:text-slate-800"
              >
                Sign in
              </button>
              <button
                type="button"
                className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm"
              >
                Create account
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <Alert>{error}</Alert>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className={labelClass}>Full name</span>
                  <input
                    className={inputClass}
                    required
                    value={signupForm.name}
                    onChange={(event) =>
                      setSignupForm({ ...signupForm, name: event.target.value })
                    }
                    placeholder="Your full name"
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Employee ID</span>
                  <input
                    className={inputClass}
                    required
                    value={signupForm.employeeId}
                    onChange={(event) =>
                      setSignupForm({
                        ...signupForm,
                        employeeId: event.target.value,
                      })
                    }
                    placeholder="e.g. 10021"
                    autoComplete="off"
                  />
                </label>
              </div>
              <label className="block">
                <span className={labelClass}>Email</span>
                <input
                  className={inputClass}
                  type="email"
                  required
                  value={signupForm.email}
                  onChange={(event) =>
                    setSignupForm({ ...signupForm, email: event.target.value })
                  }
                  placeholder="you@kpindustries.com"
                  autoComplete="email"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className={labelClass}>Department</span>
                  <input
                    className={inputClass}
                    required
                    value={signupForm.department}
                    onChange={(event) =>
                      setSignupForm({
                        ...signupForm,
                        department: event.target.value,
                      })
                    }
                    list="signup-departments"
                  />
                  <datalist id="signup-departments">
                    {[
                      "Engineering",
                      "Field Service",
                      "Human Resources",
                      "Accounts",
                      "Administration",
                    ].map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </label>
                <label className="block">
                  <span className={labelClass}>Designation</span>
                  <input
                    className={inputClass}
                    required
                    value={signupForm.designation}
                    onChange={(event) =>
                      setSignupForm({
                        ...signupForm,
                        designation: event.target.value,
                      })
                    }
                    list="signup-designations"
                  />
                  <datalist id="signup-designations">
                    {[
                      "SERVICE ENGINEER",
                      "DESIGN ENGINEER",
                      "HR EXECUTIVE",
                      "ACCOUNTS EXECUTIVE",
                    ].map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </label>
              </div>
              <label className="block">
                <span className={labelClass}>Password</span>
                <input
                  className={inputClass}
                  type="password"
                  required
                  minLength={6}
                  value={signupForm.password}
                  onChange={(event) =>
                    setSignupForm({
                      ...signupForm,
                      password: event.target.value,
                    })
                  }
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                />
              </label>
              <button
                className={`${btnPrimary} w-full`}
                disabled={busy}
                type="submit"
              >
                {busy ? "Creating account…" : "Create account"}
              </button>
              <p className="text-center text-xs text-slate-400">
                Already registered?{" "}
                <button
                  type="button"
                  className="font-semibold text-teal-700"
                  onClick={() => switchMode("login")}
                >
                  Sign in instead
                </button>
              </p>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
