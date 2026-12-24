import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, company, logout } = useAuth();

  const link = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium ${
      isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-white px-6 py-3 shadow">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold text-indigo-600">Beacon</h1>
          <nav className="flex gap-1">
            <NavLink to="/dashboard" className={link}>Dashboard</NavLink>
            <NavLink to="/tickets" className={link}>Tickets</NavLink>
          </nav>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-slate-500">{company?.name}</span>
          <span className="text-slate-700">
            {user.name}{" "}
            <span className="rounded bg-indigo-100 px-2 py-0.5 text-indigo-700">{user.role}</span>
          </span>
          <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1 hover:bg-slate-50">
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-6">
        <Outlet />
      </main>
    </div>
  );
}