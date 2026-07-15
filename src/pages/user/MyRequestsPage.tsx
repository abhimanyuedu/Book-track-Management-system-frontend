import { useState, useEffect, useCallback } from "react";
import { Clock, Trash2, BookCheck, BookOpen } from "lucide-react";
import Layout from "../../components/Layout";
import { PageLoader } from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";
import { api } from "../../api/client";
import { useToast } from "../../context/ToastContext";

interface BorrowRow {
  bookId?: string;
  copyId?: string;
  title?: string;
  author?: string;
  status?: string;
  requestDate?: string;
  dueDate?: string;
}

interface SubmissionRow {
  copyId?: string;
  title?: string;
  author?: string;
  status?: string;
  requestDate?: string;
}

type Tab = "borrows" | "submissions";

function extractRows(data: unknown): BorrowRow[] {
  if (Array.isArray(data)) return data as BorrowRow[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of ["requests", "data", "content", "result", "items"]) {
      if (Array.isArray(obj[key])) return obj[key] as BorrowRow[];
    }
  }
  return [];
}

function extractSubmissions(data: unknown): SubmissionRow[] {
  if (Array.isArray(data)) return data as SubmissionRow[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of ["submissions", "data", "content", "result", "items"]) {
      if (Array.isArray(obj[key])) return obj[key] as SubmissionRow[];
    }
  }
  return [];
}

export default function MyRequestsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>("borrows");
  const [borrows, setBorrows] = useState<BorrowRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [deleteBorrowTarget, setDeleteBorrowTarget] = useState<BorrowRow | null>(null);
  const [deleteSubTarget, setDeleteSubTarget] = useState<SubmissionRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(() => {
    setLoading(true);
    Promise.all([api.getAllRequests(), api.getAllSubmitRequests()])
      .then(([borrowData, subData]) => {
        setBorrows(extractRows(borrowData));
        setSubmissions(extractSubmissions(subData));
      })
      .catch(() => showToast("Failed to load your requests", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleDeleteBorrow = async () => {
    if (!deleteBorrowTarget?.bookId) return;
    setDeleting(true);
    try {
      await api.deleteBookRequest({ bookId: deleteBorrowTarget.bookId });
      showToast("Borrow request cancelled", "success");
      setBorrows((prev) =>
        prev.filter((r) => r.bookId !== deleteBorrowTarget.bookId)
      );
      setDeleteBorrowTarget(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to cancel request",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteSubmission = async () => {
    if (!deleteSubTarget?.copyId) return;
    setDeleting(true);
    try {
      await api.deleteSubmissionRequest({ copyId: deleteSubTarget.copyId });
      showToast("Submission request deleted", "success");
      setSubmissions((prev) =>
        prev.filter((s) => s.copyId !== deleteSubTarget.copyId)
      );
      setDeleteSubTarget(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete submission",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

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
          My Requests
        </h1>
        <p className="text-stone-500">
          Track and manage your borrow requests and book return submissions.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-stone-200">
        <TabButton
          active={tab === "borrows"}
          onClick={() => setTab("borrows")}
          icon={<BookOpen className="w-4 h-4" />}
          label="Borrow Requests"
          count={borrows.length}
        />
        <TabButton
          active={tab === "submissions"}
          onClick={() => setTab("submissions")}
          icon={<BookCheck className="w-4 h-4" />}
          label="Return Submissions"
          count={submissions.length}
        />
      </div>

      {tab === "borrows" &&
        (borrows.length === 0 ? (
          <EmptyState
            icon={<Clock className="w-7 h-7" />}
            title="No borrow requests"
            message="Scan a book's QR code from the library to request borrowing it."
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200">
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
                    <th className="text-right text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {borrows.map((req, idx) => (
                    <tr key={idx} className="hover:bg-stone-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-stone-900">
                          {req.title || "Unknown Title"}
                        </div>
                        <div className="text-sm text-stone-500">
                          {req.author || "Unknown Author"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-6 py-4 text-sm text-stone-600">
                        {req.requestDate
                          ? new Date(req.requestDate).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-6 py-4 text-sm text-stone-600">
                        {req.dueDate
                          ? new Date(req.dueDate).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setDeleteBorrowTarget(req)}
                          className="btn-ghost text-red-500 hover:bg-red-50 hover:text-red-700"
                          title="Cancel borrow request"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {tab === "submissions" &&
        (submissions.length === 0 ? (
          <EmptyState
            icon={<BookCheck className="w-7 h-7" />}
            title="No return submissions"
            message="Scan a borrowed book's QR code to submit its return."
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200">
                    <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                      Book
                    </th>
                    <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                      Copy ID
                    </th>
                    <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                      Status
                    </th>
                    <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                      Submitted
                    </th>
                    <th className="text-right text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {submissions.map((sub, idx) => (
                    <tr key={idx} className="hover:bg-stone-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-stone-900">
                          {sub.title || "Unknown Title"}
                        </div>
                        <div className="text-sm text-stone-500">
                          {sub.author || "Unknown Author"}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-mono text-stone-600">
                        {sub.copyId || "—"}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={sub.status} />
                      </td>
                      <td className="px-6 py-4 text-sm text-stone-600">
                        {sub.requestDate
                          ? new Date(sub.requestDate).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setDeleteSubTarget(sub)}
                          className="btn-ghost text-red-500 hover:bg-red-50 hover:text-red-700"
                          title="Delete submission request"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      <ConfirmDialog
        open={!!deleteBorrowTarget}
        title="Cancel Borrow Request"
        message={`Are you sure you want to cancel your borrow request for "${deleteBorrowTarget?.title}"?`}
        confirmLabel="Cancel Request"
        danger
        loading={deleting}
        onConfirm={handleDeleteBorrow}
        onCancel={() => setDeleteBorrowTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteSubTarget}
        title="Delete Return Submission"
        message={`Are you sure you want to delete your return submission for "${deleteSubTarget?.title}"?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleDeleteSubmission}
        onCancel={() => setDeleteSubTarget(null)}
      />
    </Layout>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all duration-200 ${
        active
          ? "border-stone-900 text-stone-900"
          : "border-transparent text-stone-500 hover:text-stone-700"
      }`}
    >
      {icon}
      {label}
      <span
        className={`text-xs px-1.5 py-0.5 rounded-full ${
          active ? "bg-stone-900 text-white" : "bg-stone-200 text-stone-600"
        }`}
      >
        {count}
      </span>
    </button>
  );
}
