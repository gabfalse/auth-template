import { GraduationCap, ShieldCheck, Users } from "lucide-react";

export default function AuthLayout({ children }) {
  return (
    <main className="platform-auth min-h-screen">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* BRANDING */}
        <section className="relative hidden overflow-hidden bg-secondary p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-secondary">
              <GraduationCap size={27} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Ilyon Academy
              </h1>
              <p className="text-xs text-white/60">
                Education Management Platform
              </p>
            </div>
          </div>

          <div className="relative z-10 max-w-lg">
            <span className="mb-5 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white/80">
              EDUCATION MANAGEMENT SYSTEM
            </span>

            <h2 className="text-4xl font-extrabold leading-tight xl:text-5xl">
              Kelola lembaga pendidikan dalam satu platform.
            </h2>

            <p className="mt-6 max-w-md leading-7 text-white/65">
              Sistem terpadu untuk mengelola siswa, program belajar, kehadiran,
              tutor, dan keuangan lembaga pendidikan.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3">
                  <Users size={21} />
                </div>

                <div>
                  <p className="font-bold">Manajemen Terpadu</p>
                  <p className="text-sm text-white/55">
                    Semua aktivitas dalam satu dashboard.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <p className="font-bold">Data Lebih Terorganisir</p>
                  <p className="text-sm text-white/55">
                    Pengelolaan data lembaga secara terpusat.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs text-white/40">
            © {new Date().getFullYear()} Ilyon Academy. All rights reserved.
          </p>
        </section>

        {/* FORM */}
        <section className="flex items-center justify-center bg-background px-5 py-12 sm:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="rounded-xl bg-primary/15 p-3 text-secondary">
                <GraduationCap size={25} />
              </div>

              <span className="text-lg font-extrabold text-secondary">
                Ilyon Academy
              </span>
            </div>

            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
