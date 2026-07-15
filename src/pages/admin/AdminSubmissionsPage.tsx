import { useState, useEffect } from "react";
import { Inbox, BookCheck, X, User, Calendar, BookOpen } from "lucide-react";
import Layout from "../../components/Layout";
import { PageLoader, Spinner } from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";
import { api } from "../../api/client";
import { useToast } from "../../context/ToastContext";

interface SubmissionRow {
  copyId?: string;
  username?: string;
  email?: string;
  title?: string;
  author?: string;
  status?: string;
  requestDate?: string;
}

function extractRows(data: unknown): SubmissionRow[] {
  if (Array.isArray(data)) return data as SubmissionRow[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of ["submissions", "data", "content", "result", "items"]) {
      if (Array.isArray(obj[key])) return obj[key] as SubmissionRow[];
    }
  }
  return [];
}

export default function AdminSubmissionsPage() {
  const { showToast } = useToast();
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SubmissionRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .getAllSubmitRequests()
      .then((data) => setSubmissions(extractRows(data)))
      .catch(() => showToast("Failed to load submissions", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [showToast]);

  const handleAccept = async (copyId: string) => {
    setActing(copyId);
    try {
      await api.submitBook({ copyId });
      showToast("Book submission accepted!", "success");
      load();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to accept submission",
        "error"
      );
    } finally {
      setActing(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?.copyId) return;
    setDeleting(true);
    try {
      await api.deleteSubmissionRequest({ copyId: deleteTarget.copyId });
      showToast("Submission deleted", "success");
      setSubmissions((prev) => prev.filter((s) => s !== deleteTarget));
      setDeleteTarget(null);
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
          Book Submissions
        </h1>
        <p className="text-stone-500">
          Review book return submissions from users.
        </p>
      </div>

      {submissions.length === 0 ? (
        <EmptyState
          icon={<Inbox className="w-7 h-7" />}
          title="No pending submissions"
          message="All book return submissions have been processed."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {submissions.map((sub, idx) => (
            <div
              key={idx}
              className="card p-5 flex flex-col animate-fade-up"
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              {/* Book info */}
              <div className="flex items-start gap-3 mb-4">
                <div className="w-11 h-14 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-md flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif font-semibold text-stone-900 leading-snug line-clamp-2">
                    {sub.title || "Unknown Title"}
                  </h3>
                  <p className="text-sm text-stone-500">
                    {sub.author || "Unknown Author"}
                  </p>
                  {sub.copyId && (
                    <p className="text-xs text-stone-400 font-mono mt-0.5">
                      Copy: {sub.copyId}
                    </p>
                  )}
                </div>
              </div>

              {/* User info */}
              <div className="space-y-2 mb-4 flex-1">
                <div className="flex items-center gap-2 text-sm text-stone-600">
                  <User className="w-4 h-4 text-stone-400 flex-shrink-0" />
                  <span className="font-medium">{sub.username || "—"}</span>
                  {sub.email && (
                    <span className="text-stone-400 truncate">({sub.email})</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-stone-600">
                  <Calendar className="w-4 h-4 text-stone-400 flex-shrink-0" />
                  <span>
                    {sub.requestDate
                      ? new Date(sub.requestDate).toLocaleDateString()
                      : "—"}
                  </span>
                </div>
              </div>

              {/* Status + Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                <StatusBadge status={sub.status} />
                <div className="flex items-center gap-1">
                  {sub.copyId && (
                    <button
                      onClick={() => handleAccept(sub.copyId!)}
                      disabled={acting === sub.copyId}
                      className="btn-primary text-sm"
                    >
                      {acting === sub.copyId ? (
                        <Spinner className="w-4 h-4 text-white" />
                      ) : (
                        <>
                          <BookCheck className="w-4 h-4" />
                          Accept
                        </>
                      )}
                    </button>
                  )}
                  <button
                    onClick={() => setDeleteTarget(sub)}
                    className="btn-ghost text-red-500 hover:bg-red-50 hover:text-red-700"
                    title="Delete submission"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Submission"
        message="Are you sure you want to delete this submission request?"
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
