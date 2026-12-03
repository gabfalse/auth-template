import { GraduationCap, Mail, ShieldCheck, UserRound } from "lucide-react";

import { useAuth } from "../../Context/AuthContext";

export default function UserDashboard() {
  const { user, authStatus } = useAuth();

  return (
    <main className="min-h-screen bg-platform-background px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-platform-primary text-white">
            <GraduationCap size={26} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold text-platform-text">
              Ilyon Academy
            </h1>
            <p className="text-sm text-platform-muted">User Dashboard</p>
          </div>
        </header>

        <section className="mb-8 rounded-3xl bg-platform-primary p-8 text-white">
          <p className="text-sm text-white/80">Dashboard Pengguna</p>

          <h2 className="mt-3 text-3xl font-extrabold">
            Halo, {user?.fullName || "Pengguna"}!
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-white/80">
            Selamat datang di Ilyon Academy. Autentikasi akun kamu berhasil dan
            halaman dashboard berhasil diakses.
          </p>
        </section>

        <section className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-platform-border bg-platform-surface p-6">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-platform-primary/10 text-platform-primary">
              <UserRound size={22} />
            </div>

            <p className="text-sm text-platform-muted">Nama Pengguna</p>
            <p className="mt-2 break-words font-bold text-platform-text">
              {user?.fullName || "-"}
            </p>
          </div>

          <div className="rounded-2xl border border-platform-border bg-platform-surface p-6">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-platform-primary/10 text-platform-primary">
              <Mail size={22} />
            </div>

            <p className="text-sm text-platform-muted">Email</p>
            <p className="mt-2 break-words font-bold text-platform-text">
              {user?.email || "-"}
            </p>
          </div>

          <div className="rounded-2xl border border-platform-border bg-platform-surface p-6">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-platform-primary/10 text-platform-primary">
              <ShieldCheck size={22} />
            </div>

            <p className="text-sm text-platform-muted">Status Akun</p>
            <p className="mt-2 font-bold capitalize text-platform-text">
              {user?.status || "-"}
            </p>
          </div>

          <div className="rounded-2xl border border-platform-border bg-platform-surface p-6">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-platform-primary/10 text-platform-primary">
              <GraduationCap size={22} />
            </div>

            <p className="text-sm text-platform-muted">Status Autentikasi</p>
            <p className="mt-2 font-bold capitalize text-platform-text">
              {authStatus}
            </p>
          </div>
        </section>

        <div className="mt-8 rounded-2xl border border-platform-border bg-platform-surface p-6">
          <h3 className="font-bold text-platform-text">
            Tes Autentikasi Berhasil
          </h3>

          <p className="mt-2 text-sm leading-7 text-platform-muted">
            Jika halaman ini tampil dan informasi pengguna muncul, berarti
            proteksi route dan pengambilan data sesi pengguna berhasil.
          </p>
        </div>
      </div>
    </main>
  );
}
