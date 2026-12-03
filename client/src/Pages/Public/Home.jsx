import { ArrowRight, GraduationCap, ShieldCheck, Users } from "lucide-react";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <main className="min-h-screen bg-platform-background text-platform-text">
      <section className="relative flex min-h-screen items-center overflow-hidden px-6 py-16">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-platform-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-platform-accent/10 blur-3xl" />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-16 lg:grid-cols-2">
          <div>
            <div className="mb-8 inline-flex items-center gap-3 rounded-2xl bg-platform-surface px-4 py-3 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-platform-primary text-white">
                <GraduationCap size={25} />
              </div>

              <div>
                <p className="font-bold">Ilyon Academy</p>
                <p className="text-xs text-platform-muted">
                  Education Management Platform
                </p>
              </div>
            </div>

            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-platform-primary">
              Manage Your Education Business
            </p>

            <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Kelola lembaga pendidikan dengan{" "}
              <span className="text-platform-primary">lebih mudah.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-platform-muted">
              Satu platform untuk membantu mengelola siswa, program belajar,
              tutor, kehadiran, dan keuangan lembaga pendidikan.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-platform-primary px-6 py-3.5 font-bold text-white shadow-lg shadow-platform-primary/20 transition hover:brightness-95"
              >
                Mulai Sekarang
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center rounded-xl border border-platform-border bg-platform-surface px-6 py-3.5 font-bold text-platform-text transition hover:bg-platform-background"
              >
                Login
              </Link>
            </div>

            <p className="mt-8 text-sm text-platform-muted">
              Platform manajemen pendidikan untuk lembaga yang terus berkembang.
            </p>
          </div>

          <div className="hidden lg:block">
            <div className="rounded-3xl border border-platform-border bg-platform-surface p-8 shadow-2xl shadow-platform-primary/5">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <p className="text-sm text-platform-muted">
                    Platform Overview
                  </p>
                  <h2 className="mt-1 text-2xl font-bold">Ilyon Academy</h2>
                </div>

                <div className="rounded-2xl bg-platform-primary/10 p-3 text-platform-primary">
                  <GraduationCap size={28} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 rounded-2xl bg-platform-background p-5">
                  <div className="rounded-xl bg-platform-primary/10 p-3 text-platform-primary">
                    <Users size={24} />
                  </div>
                  <div>
                    <p className="font-bold">Manajemen Siswa</p>
                    <p className="text-sm text-platform-muted">
                      Data siswa terorganisasi.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl bg-platform-background p-5">
                  <div className="rounded-xl bg-platform-accent/15 p-3 text-platform-accent">
                    <GraduationCap size={24} />
                  </div>
                  <div>
                    <p className="font-bold">Program Pembelajaran</p>
                    <p className="text-sm text-platform-muted">
                      Atur program dan jadwal belajar.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl bg-platform-background p-5">
                  <div className="rounded-xl bg-platform-primary/10 p-3 text-platform-primary">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <p className="font-bold">Satu Platform Terintegrasi</p>
                    <p className="text-sm text-platform-muted">
                      Kelola operasional dalam satu tempat.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-platform-primary p-5 text-white">
                <p className="text-sm text-white/80">Ilyon Academy SaaS</p>
                <p className="mt-1 text-xl font-bold">
                  Your Education, Organized.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
