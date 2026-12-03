import { Navigate, Outlet } from "react-router-dom";
import { useAccount } from "./AuthProvider";

// Client-side auth guard, replacing the old `_authenticated` layout route's
// `beforeLoad` redirect (no SSR here, so the check runs after the Supabase
// session has resolved in AuthProvider's auth-state listener).
export function ProtectedRoute() {
  const { user, loading } = useAccount();
  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;
  return <Outlet />;
}
