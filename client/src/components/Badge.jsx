const priorityColors = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-orange-100 text-orange-700",
  critical: "bg-red-100 text-red-700",
};

const statusColors = {
  new: "bg-indigo-100 text-indigo-700",
  in_progress: "bg-amber-100 text-amber-700",
  resolved: "bg-green-100 text-green-700",
  closed: "bg-slate-200 text-slate-600",
};

const pill = "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize";

export function PriorityBadge({ value }) {
  return <span className={`${pill} ${priorityColors[value] || ""}`}>{value}</span>;
}

export function StatusBadge({ value }) {
  return <span className={`${pill} ${statusColors[value] || ""}`}>{value.replace("_", " ")}</span>;
}