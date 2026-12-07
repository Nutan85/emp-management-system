import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, ShieldCheck } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function PortalSelect() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [dbMode, setDbMode] = useState("");

  useEffect(() => {
    api("/health")
      .then((data) => setDbMode(data.db))
      .catch(() => setDbMode("offline"));
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070b14] text-white">
      <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-5 py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-300">
          KP Technologies
        </p>
        <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
          KP Industries
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-300">
          Employee management for attendance, payroll, leave, expenses, and
          shop-floor tasks. Choose a portal to sign in.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <button
            type="button"
            onClick={() => navigate("/employee/login")}
            className="group rounded-3xl border border-white/10 bg-white/5 p-6 text-left transition hover:-translate-y-0.5 hover:bg-white/10"
          >
            <div className="mb-8 grid h-12 w-12 place-items-center rounded-2xl bg-teal-400 text-[#07110e]">
              <Building2 size={22} />
            </div>
            <h2 className="text-2xl font-semibold">Employee Portal</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Punch in with a live camera check, update tasks, apply for leave,
              and upload expense bills.
            </p>
            <p className="mt-6 text-sm font-semibold text-teal-300">
              Continue to employee login →
            </p>
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/login")}
            className="group rounded-3xl border border-white/10 bg-white/5 p-6 text-left transition hover:-translate-y-0.5 hover:bg-white/10"
          >
            <div className="mb-8 grid h-12 w-12 place-items-center rounded-2xl bg-white text-[#0A0E1A]">
              <ShieldCheck size={22} />
            </div>
            <h2 className="text-2xl font-semibold">Admin Portal</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Payroll summaries, attendance control, employee directory,
              reports, and master settings.
            </p>
            <p className="mt-6 text-sm font-semibold text-teal-300">
              Continue to admin login →
            </p>
          </button>
        </div>

        {user && (
          <button
            type="button"
            onClick={() =>
              navigate(user.role === "admin" ? "/admin" : "/employee")
            }
            className="mt-4 text-left text-sm text-teal-200 underline-offset-2 hover:underline"
          >
            Continue as {user.name}
          </button>
        )}
        {dbMode === "memory" && (
          <p className="mt-4 text-xs text-slate-400">
            Running on a temporary database because MongoDB is not installed
            locally. Records reset when the API stops.
          </p>
        )}
        {dbMode === "offline" && (
          <p className="mt-4 text-xs text-amber-200">
            The API is not running yet. Start the server, then refresh this
            page.
          </p>
        )}
      </div>
    </div>
  );
}
