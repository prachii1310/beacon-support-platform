import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, company } = useAuth();

  return (
    <div>
      <h2 className="text-2xl font-semibold">Welcome, {user.name}</h2>
      <p className="text-slate-500">Company: {company?.name}</p>
      <Link to="/tickets" className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700">
        Go to tickets
      </Link>
      <p className="mt-6 text-slate-400">Charts and SLA stats will appear here later.</p>
    </div>
  );
}