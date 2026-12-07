import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider.jsx";

export default function ProtectedRoute() {
  const { claims, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="screen-loader"><span className="spinner" /> Verifying your session…</div>;
  }

  // Access is granted only after Supabase getClaims() verifies the JWT.
  if (!claims?.sub) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}