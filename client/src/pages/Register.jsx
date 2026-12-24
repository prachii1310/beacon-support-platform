import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { user, registerCompany } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ companyName: "", name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await registerCompany(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const input = "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow">
        <div>
          <h1 className="text-2xl font-bold text-indigo-600">Register your company</h1>
          <p className="text-sm text-slate-500">You will be the admin.</p>
        </div>

        {error && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}

        <input className={input} name="companyName" placeholder="Company name" value={form.companyName} onChange={onChange} required />
        <input className={input} name="name" placeholder="Your name" value={form.name} onChange={onChange} required />
        <input className={input} name="email" type="email" placeholder="Email" value={form.email} onChange={onChange} required />
        <input className={input} name="password" type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={onChange} required minLength={6} />

        <button disabled={submitting} className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
          {submitting ? "Creating..." : "Create company"}
        </button>

        <p className="text-center text-sm text-slate-500">
          Already registered? <Link to="/login" className="text-indigo-600">Log in</Link>
        </p>
      </form>
    </div>
  );
}