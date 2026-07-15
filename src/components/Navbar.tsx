import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  BookOpen,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  BookMarked,
  ClipboardList,
  History,
  QrCode,
  Inbox,
  UserCog,
  Library,
  Clock,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface NavLink {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const userLinks: NavLink[] = [
  { to: "/library", label: "Browse Library", icon: <Library className="w-4 h-4" /> },
  { to: "/my-requests", label: "My Requests", icon: <Clock className="w-4 h-4" /> },
];

const adminLinks: NavLink[] = [
  { to: "/admin/dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
  { to: "/admin/books", label: "Manage Books", icon: <BookMarked className="w-4 h-4" /> },
  { to: "/admin/requests", label: "Borrow Requests", icon: <ClipboardList className="w-4 h-4" /> },
  { to: "/admin/submissions", label: "Book Submissions", icon: <Inbox className="w-4 h-4" /> },
  { to: "/admin/history", label: "History", icon: <History className="w-4 h-4" /> },
  { to: "/admin/users", label: "Users", icon: <UserCog className="w-4 h-4" /> },
  { to: "/admin/qrcodes", label: "QR Codes", icon: <QrCode className="w-4 h-4" /> },
];

export default function Navbar() {
  const { username, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = role?.toUpperCase().includes("ADMIN");
  const links = isAdmin ? adminLinks : userLinks;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (to: string) => location.pathname === to;

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main bar — logo + user menu only */}
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-stone-600 hover:bg-stone-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to={isAdmin ? "/admin/dashboard" : "/library"} className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-stone-900 rounded-lg flex items-center justify-center group-hover:bg-stone-800 transition">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-serif text-lg font-bold text-stone-900">BookTrack</span>
                <span className="text-[10px] uppercase tracking-wider text-stone-400 font-medium">
                  {isAdmin ? "Admin Portal" : "Library"}
                </span>
              </div>
            </Link>
          </div>

          {/* User menu */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2.5 pr-3 border-r border-stone-200">
              <div className="w-8 h-8 bg-stone-200 rounded-full flex items-center justify-center">
                <span className="text-sm font-semibold text-stone-600">
                  {username?.charAt(0).toUpperCase() || "U"}
                </span>
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-medium text-stone-900">{username}</span>
                <span className="text-[10px] text-stone-400 uppercase tracking-wide">{role}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="btn-ghost text-stone-500 hover:text-red-600 hover:bg-red-50"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Desktop secondary nav — admin tools below the main bar */}
        {isAdmin && (
          <nav className="hidden lg:flex items-center gap-1 h-12 border-t border-stone-100 overflow-x-auto">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                  isActive(link.to)
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Mobile nav drawer */}
        {mobileOpen && (
          <nav className="lg:hidden pb-4 flex flex-col gap-1 animate-fade-in">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive(link.to)
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
