import { Navigate, useRouteError } from "react-router-dom";

export function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <h1 className="text-5xl font-bold text-secondary">404</h1>
      <p className="text-muted">Halaman yang kamu cari tidak ditemukan.</p>
      <a href="/" className="font-semibold text-primary">
        Kembali ke halaman utama
      </a>
    </div>
  );
}

export function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <h1 className="text-3xl font-bold text-secondary">403</h1>
      <p className="text-muted">Kamu tidak memiliki akses ke halaman ini.</p>
      <a href="/dashboard" className="font-semibold text-primary">
        Kembali ke Dashboard
      </a>
    </div>
  );
}

export function FallbackRoute() {
  return <Navigate to="/login" replace />;
}

export function RouteError() {
  const error = useRouteError();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <h1 className="text-2xl font-bold text-secondary">Terjadi Kesalahan</h1>
      <p className="text-muted">{error?.message || "Halaman gagal dimuat."}</p>
      <a href="/" className="font-semibold text-primary">
        Kembali ke halaman utama
      </a>
    </div>
  );
}
