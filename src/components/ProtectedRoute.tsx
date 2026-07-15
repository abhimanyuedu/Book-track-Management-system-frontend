import { type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FullPageLoader } from "./Spinner";

interface ProtectedRouteProps {
  children: ReactNode;
  adminOnly?: boolean;
}

export function ProtectedRoute({ children, adminOnly }: ProtectedRouteProps) {
  const { username, role, loading } = useAuth();

  if (loading) return <FullPageLoader />;

  if (!username) return <Navigate to="/login" replace />;

  if (adminOnly && !role?.toUpperCase().includes("ADMIN")) {
    return <Navigate to="/library" replace />;
  }

  return <>{children}</>;
}
