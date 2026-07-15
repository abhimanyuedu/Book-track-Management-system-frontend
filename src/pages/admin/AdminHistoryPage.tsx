import { useState, useEffect, useMemo } from "react";
import { History, Search } from "lucide-react";
import Layout from "../../components/Layout";
import { PageLoader } from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";
import { api } from "../../api/client";
import { useToast } from "../../context/ToastContext";

interface HistoryRow {
  username?: string;
  email?: string;
  title?: string;
  author?: string;
  copyId?: string;
  status?: string;
  requestDate?: string;
  dueDate?: string;
  returnDate?: string;
}

function extractRows(data: unknown): HistoryRow[] {
  if (Array.isArray(data)) return data as HistoryRow[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of ["history", "data", "content", "result", "items"]) {
      if (Array.isArray(obj[key])) return obj[key] as HistoryRow[];
    }
  }
  return [];
}

export default function AdminHistoryPage() {
  const { showToast } = useToast();
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .getHistory()
      .then((data) => setHistory(extractRows(data)))
      .catch(() => showToast("Failed to load history", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const filtered = useMemo(() => {
    if (!search) return history;
    const q = search.toLowerCase();
    return history.filter(
      (h) =>
        h.username?.toLowerCase().includes(q) ||
        h.title?.toLowerCase().includes(q) ||
        h.author?.toLowerCase().includes(q) ||
        h.email?.toLowerCase().includes(q)
    );
  }, [history, search]);

  if (loading)
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-stone-900 mb-1">
          History
        </h1>
        <p className="text-stone-500">
          Complete borrowing and return history across all users.
        </p>
      </div>

      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by user, title, or author..."
          className="input-field pl-11"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<History className="w-7 h-7" />}
          title="No history records"
          message="Borrowing and return history will appear here."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200">
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    User
                  </th>
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    Book
                  </th>
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    Status
                  </th>
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    Requested
                  </th>
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    Due Date
                  </th>
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    Returned
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((row, idx) => (
                  <tr key={idx} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-stone-700">
                        {row.username || "—"}
                      </div>
                      <div className="text-xs text-stone-400">
                        {row.email || ""}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-stone-900">
                        {row.title || "Unknown"}
                      </div>
                      <div className="text-sm text-stone-500">
                        {row.author || ""}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-6 py-4 text-sm text-stone-600">
                      {row.requestDate
                        ? new Date(row.requestDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-stone-600">
                      {row.dueDate
                        ? new Date(row.dueDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-stone-600">
                      {row.returnDate
                        ? new Date(row.returnDate).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
}
