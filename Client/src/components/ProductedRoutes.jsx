import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // wait for the refresh-cookie check before deciding
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#123C3A] text-teal-100">
        Loading…
      </main>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}