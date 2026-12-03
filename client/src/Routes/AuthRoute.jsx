import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

export default function AuthRoute() {
  const { isAuthenticated, loading, authStatus, authError, fetchUser } =
    useAuth();

  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted">Memeriksa sesi pengguna...</p>
      </div>
    );
  }

  if (authStatus === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-sm text-muted">
          {authError || "Gagal memeriksa sesi pengguna."}
        </p>

        <button
          type="button"
          onClick={fetchUser}
          className="rounded-lg bg-primary px-5 py-2.5 text-white"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
