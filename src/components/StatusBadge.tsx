import type { BookStatus } from "../types";

const statusConfig: Record<string, { label: string; classes: string }> = {
  AVAILABLE: {
    label: "Available",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  PENDING: {
    label: "Pending",
    classes: "bg-amber-50 text-amber-700 border-amber-200",
  },
  BORROWED: {
    label: "Borrowed",
    classes: "bg-blue-50 text-blue-700 border-blue-200",
  },
  APPROVED: {
    label: "Approved",
    classes: "bg-teal-50 text-teal-700 border-teal-200",
  },
  LOST: {
    label: "Lost",
    classes: "bg-red-50 text-red-700 border-red-200",
  },
  MAINTENANCE: {
    label: "Maintenance",
    classes: "bg-stone-100 text-stone-600 border-stone-300",
  },
};

export function StatusBadge({ status }: { status?: string }) {
  if (!status) return null;
  const config = statusConfig[status] || {
    label: status,
    classes: "bg-stone-50 text-stone-600 border-stone-200",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.classes}`}
    >
      {config.label}
    </span>
  );
}

export function StatusBadgeForBookStatus({ status }: { status?: BookStatus }) {
  return <StatusBadge status={status} />;
}
