import { useState, useEffect } from "react";
import { ClipboardList, Check, User, Calendar, BookOpen } from "lucide-react";
import Layout from "../../components/Layout";
import { PageLoader, Spinner } from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";
import { api } from "../../api/client";
import { useToast } from "../../context/ToastContext";

interface RequestRow {
  bookId?: string;
  copyId?: string;
  username?: string;
  email?: string;
  title?: string;
  author?: string;
  status?: string;
  requestDate?: string;
}

function extractRows(data: unknown): RequestRow[] {
  if (Array.isArray(data)) return data as RequestRow[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of ["requests", "data", "content", "result", "items"]) {
      if (Array.isArray(obj[key])) return obj[key] as RequestRow[];
    }
  }
  return [];
}

export default function AdminRequestsPage() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api
      .getAllRequests()
      .then((data) => setRequests(extractRows(data)))
      .catch(() => showToast("Failed to load requests", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [showToast]);

  const handleAccept = async (copyId: string) => {
    setActing(copyId);
    try {
      await api.acceptRequest({ copyId });
      showToast("Request accepted and book granted!", "success");
      load();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to accept request",
        "error"
      );
    } finally {
      setActing(null);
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
          Borrow Requests
        </h1>
        <p className="text-stone-500">
          Review and approve book borrowing requests from users.
        </p>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="w-7 h-7" />}
          title="No pending requests"
          message="All borrowing requests have been processed."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {requests.map((req, idx) => (
            <div
              key={idx}
              className="card p-5 flex flex-col animate-fade-up"
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              {/* Book info */}
              <div className="flex items-start gap-3 mb-4">
                <div className="w-11 h-14 bg-gradient-to-br from-stone-200 to-stone-300 rounded-md flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-5 h-5 text-stone-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif font-semibold text-stone-900 leading-snug line-clamp-2">
                    {req.title || "Unknown Title"}
                  </h3>
                  <p className="text-sm text-stone-500">
                    {req.author || "Unknown Author"}
                  </p>
                </div>
              </div>

              {/* User info */}
              <div className="space-y-2 mb-4 flex-1">
                <div className="flex items-center gap-2 text-sm text-stone-600">
                  <User className="w-4 h-4 text-stone-400 flex-shrink-0" />
                  <span className="font-medium">{req.username || "—"}</span>
                  {req.email && (
                    <span className="text-stone-400 truncate">({req.email})</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-stone-600">
                  <Calendar className="w-4 h-4 text-stone-400 flex-shrink-0" />
                  <span>
                    {req.requestDate
                      ? new Date(req.requestDate).toLocaleDateString()
                      : "—"}
                  </span>
                </div>
              </div>

              {/* Status + Action */}
              <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                <StatusBadge status={req.status} />
                {req.copyId && (
                  <button
                    onClick={() => handleAccept(req.copyId!)}
                    disabled={acting === req.copyId}
                    className="btn-primary text-sm"
                  >
                    {acting === req.copyId ? (
                      <Spinner className="w-4 h-4 text-white" />
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Accept
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
