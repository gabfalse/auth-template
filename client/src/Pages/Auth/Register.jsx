import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Building2,
  UserRound,
  Mail,
  LockKeyhole,
  LoaderCircle,
} from "lucide-react";

import AuthLayout from "../../Layouts/AuthLayout";
import api from "../../Service/Api";

export default function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    organizationName: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setMessageType("error");

    if (form.password.length < 8) {
      setMessage("Password harus memiliki minimal 8 karakter.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setMessage("Konfirmasi password tidak sama.");
      return;
    }

    const normalizedEmail = form.email.trim().toLowerCase();

    setLoading(true);

    try {
      const response = await api.post("/auth/register", {
        fullName: form.fullName.trim(),
        email: normalizedEmail,
        organizationName: form.organizationName.trim(),
        password: form.password,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Registrasi gagal diproses.");
      }

      // Arahkan pengguna ke halaman verifikasi.
      // Email dikirim melalui location.state, bukan URL.
      navigate("/verify-email", {
        replace: true,
        state: {
          email: normalizedEmail,
        },
      });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Registrasi gagal. Silakan coba kembali.",
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div>
        {/* HEADER */}
        <div className="mb-7">
          <span className="text-sm font-bold uppercase tracking-wider text-platform-primary">
            Get Started
          </span>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-platform-secondary">
            Buat akun Ilyon
          </h2>

          <p className="mt-3 text-sm leading-6 text-platform-muted">
            Mulai kelola lembaga pendidikanmu melalui satu platform terpadu.
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* NAMA LENGKAP */}
          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block text-sm font-bold text-platform-secondary"
            >
              Nama lengkap
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-platform-muted"
              />

              <input
                id="fullName"
                name="fullName"
                type="text"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Nama lengkap kamu"
                autoComplete="name"
                maxLength={150}
                required
                disabled={loading}
                className="w-full rounded-xl border border-platform-border bg-platform-surface py-3.5 pl-12 pr-4 text-sm text-platform-text outline-none transition placeholder:text-platform-muted focus:border-platform-primary focus:ring-4 focus:ring-platform-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          {/* EMAIL */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-bold text-platform-secondary"
            >
              Email
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-platform-muted"
              />

              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="nama@email.com"
                autoComplete="email"
                maxLength={255}
                required
                disabled={loading}
                className="w-full rounded-xl border border-platform-border bg-platform-surface py-3.5 pl-12 pr-4 text-sm text-platform-text outline-none transition placeholder:text-platform-muted focus:border-platform-primary focus:ring-4 focus:ring-platform-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          {/* NAMA ORGANISASI */}
          <div>
            <label
              htmlFor="organizationName"
              className="mb-2 block text-sm font-bold text-platform-secondary"
            >
              Nama lembaga pendidikan
            </label>

            <div className="relative">
              <Building2
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-platform-muted"
              />

              <input
                id="organizationName"
                name="organizationName"
                type="text"
                value={form.organizationName}
                onChange={handleChange}
                placeholder="Contoh: Ilyon Academy"
                maxLength={150}
                required
                disabled={loading}
                className="w-full rounded-xl border border-platform-border bg-platform-surface py-3.5 pl-12 pr-4 text-sm text-platform-text outline-none transition placeholder:text-platform-muted focus:border-platform-primary focus:ring-4 focus:ring-platform-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-bold text-platform-secondary"
            >
              Password
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-platform-muted"
              />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                placeholder="Buat password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                disabled={loading}
                className="w-full rounded-xl border border-platform-border bg-platform-surface py-3.5 pl-12 pr-12 text-sm text-platform-text outline-none transition placeholder:text-platform-muted focus:border-platform-primary focus:ring-4 focus:ring-platform-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                disabled={loading}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-platform-muted transition hover:text-platform-secondary"
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <p className="mt-1.5 text-xs text-platform-muted">
              Gunakan minimal 8 karakter.
            </p>
          </div>

          {/* KONFIRMASI PASSWORD */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-bold text-platform-secondary"
            >
              Konfirmasi password
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-platform-muted"
              />

              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Ulangi password"
                autoComplete="new-password"
                maxLength={128}
                required
                disabled={loading}
                className="w-full rounded-xl border border-platform-border bg-platform-surface py-3.5 pl-12 pr-12 text-sm text-platform-text outline-none transition placeholder:text-platform-muted focus:border-platform-primary focus:ring-4 focus:ring-platform-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword((current) => !current)}
                disabled={loading}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-platform-muted transition hover:text-platform-secondary"
                aria-label={
                  showConfirmPassword
                    ? "Sembunyikan konfirmasi password"
                    : "Tampilkan konfirmasi password"
                }
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* MESSAGE */}
          {message && (
            <div
              role={messageType === "error" ? "alert" : "status"}
              className={`rounded-xl p-3 text-sm ${
                messageType === "success"
                  ? "border border-green-200 bg-green-50 text-green-700"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {message}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-platform-primary py-3.5 text-sm font-extrabold text-white shadow-lg shadow-platform-primary/20 transition hover:bg-platform-secondary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                Buat Akun
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* LOGIN LINK */}
        <p className="mt-7 text-center text-sm text-platform-muted">
          Sudah memiliki akun?{" "}
          <Link
            to="/login"
            className="font-extrabold text-platform-primary transition hover:text-platform-secondary"
          >
            Masuk sekarang
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
