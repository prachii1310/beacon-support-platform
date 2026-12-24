import { useState } from "react";
import { createTicket } from "../api/ticketApi";

export default function CreateTicketModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", description: "", priority: "medium" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const ticket = await createTicket(form);
      onCreated(ticket);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
      setSubmitting(false);
    }
  };

  const input = "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500";

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={onSubmit} className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold">New ticket</h2>

        {error && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}

        <input className={input} name="title" placeholder="Title (e.g. Invoice sync is failing)" value={form.title} onChange={onChange} required maxLength={200} />
        <textarea className={input} name="description" rows={5} placeholder="Describe the problem. Include error messages if any." value={form.description} onChange={onChange} required />
        <select className={input} name="priority" value={form.priority} onChange={onChange}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-50">
            Cancel
          </button>
          <button disabled={submitting} className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
            {submitting ? "Creating..." : "Create ticket"}
          </button>
        </div>
      </form>
    </div>
  );
}