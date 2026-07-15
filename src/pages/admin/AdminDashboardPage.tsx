import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  BookMarked,
  ClipboardList,
  Inbox,
  Users,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import Layout from "../../components/Layout";
import { PageLoader } from "../../components/Spinner";
import { api } from "../../api/client";
import { useToast } from "../../context/ToastContext";

interface DashboardData {
  totalBooks?: number;
  availableBooks?: number;
  borrowedBooks?: number;
  pendingRequests?: number;
  totalUsers?: number;
  totalRequests?: number;
  totalSubmissions?: number;
}

function parseDashboard(data: unknown): DashboardData {
  if (typeof data === "string") {
    try {
      return JSON.parse(data) as DashboardData;
    } catch {
      return {};
    }
  }
  if (data && typeof data === "object") return data as DashboardData;
  return {};
}

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [dashboard, setDashboard] = useState<DashboardData>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .dashboard()
      .then((data) => setDashboard(parseDashboard(data)))
      .catch(() => showToast("Failed to load dashboard data", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const stats = [
    {
      label: "Total Books",
      value: dashboard.totalBooks ?? "—",
      icon: <BookMarked className="w-5 h-5" />,
      color: "bg-stone-900",
      bg: "bg-stone-50",
    },
    {
      label: "Available",
      value: dashboard.availableBooks ?? "—",
      icon: <TrendingUp className="w-5 h-5" />,
      color: "bg-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Borrowed",
      value: dashboard.borrowedBooks ?? "—",
      icon: <BookMarked className="w-5 h-5" />,
      color: "bg-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Pending Requests",
      value: dashboard.pendingRequests ?? "—",
      icon: <ClipboardList className="w-5 h-5" />,
      color: "bg-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Submissions",
      value: dashboard.totalSubmissions ?? "—",
      icon: <Inbox className="w-5 h-5" />,
      color: "bg-teal-600",
      bg: "bg-teal-50",
    },
    {
      label: "Total Users",
      value: dashboard.totalUsers ?? "—",
      icon: <Users className="w-5 h-5" />,
      color: "bg-stone-600",
      bg: "bg-stone-50",
    },
  ];

  if (loading)
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );

  return (
    <Layout>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <LayoutDashboard className="w-7 h-7 text-stone-900" />
          <h1 className="font-serif text-3xl font-bold text-stone-900">
            Dashboard
          </h1>
        </div>
        <p className="text-stone-500">
          Overview of your library system at a glance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {stats.map((stat, idx) => (
          <div
            key={stat.label}
            className="card p-6 flex items-center gap-4 hover:shadow-md transition-all duration-200 animate-fade-up"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div
              className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center text-white flex-shrink-0`}
            >
              {stat.icon}
            </div>
            <div>
              <p className="text-sm text-stone-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-stone-900 font-serif">
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 card p-6">
        <h2 className="font-serif text-xl font-semibold text-stone-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <QuickLink
            to="/admin/books"
            icon={<BookMarked className="w-5 h-5" />}
            label="Manage Books"
          />
          <QuickLink
            to="/admin/requests"
            icon={<ClipboardList className="w-5 h-5" />}
            label="Review Requests"
          />
          <QuickLink
            to="/admin/submissions"
            icon={<Inbox className="w-5 h-5" />}
            label="Review Submissions"
          />
          <QuickLink
            to="/admin/history"
            icon={<LayoutDashboard className="w-5 h-5" />}
            label="View History"
          />
          <QuickLink
            to="/admin/users"
            icon={<Users className="w-5 h-5" />}
            label="Manage Users"
          />
          <QuickLink
            to="/admin/qrcodes"
            icon={<AlertCircle className="w-5 h-5" />}
            label="Generate QR Codes"
          />
        </div>
      </div>
    </Layout>
  );
}

function QuickLink({
  to,
  icon,
  label,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 px-4 py-3 rounded-lg border border-stone-200 hover:border-stone-300 hover:bg-stone-50 transition-all duration-200 group"
    >
      <span className="text-stone-500 group-hover:text-stone-900 transition">
        {icon}
      </span>
      <span className="font-medium text-stone-700 group-hover:text-stone-900">
        {label}
      </span>
    </Link>
  );
}
