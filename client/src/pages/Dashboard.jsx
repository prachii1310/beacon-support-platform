import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, company, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-white px-6 py-3 shadow">
        <h1 className="text-xl font-bold text-indigo-600">Beacon</h1>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-slate-600">
            {user.name} <span className="rounded bg-indigo-100 px-2 py-0.5 text-indigo-700">{user.role}</span>
          </span>
          <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1 hover:bg-slate-50">
            Log out
          </button>
        </div>
      </header>

      <main className="p-6">
        <h2 className="text-2xl font-semibold">Welcome, {user.name}</h2>
        <p className="text-slate-500">Company: {company?.name}</p>
        <p className="mt-6 text-slate-400">Tickets will appear here from Day 7.</p>
      </main>
    </div>
  );
}