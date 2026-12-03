import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  LoaderCircle,
} from "lucide-react";

import AuthLayout from "../../Layouts/AuthLayout";
import { useAuth } from "../../Context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, loginWithGoogle } = useAuth();

  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });

      navigate(redirectTo, { replace: true });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Login gagal. Silakan periksa email dan password.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setMessage("Integrasi Google Sign-In belum dihubungkan ke tombol ini.");
  }

  return (
    <AuthLayout>
      <div>
        {/* HEADER */}
        <div className="mb-8">
          <span className="text-sm font-bold uppercase tracking-wider text-platform-primary">
            Welcome Back
          </span>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-platform-secondary">
            Selamat datang kembali!
          </h2>

          <p className="mt-3 text-sm leading-6 text-platform-muted">
            Masuk ke akun Ilyon Academy untuk mengelola lembaga pendidikanmu.
          </p>
        </div>

        {/* FORM LOGIN */}
        <form onSubmit={handleSubmit} className="space-y-5">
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
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-platform-muted"
              />

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setMessage("");
                }}
                placeholder="nama@email.com"
                autoComplete="email"
                required
                disabled={loading || googleLoading}
                className="w-full rounded-xl border border-platform-border bg-platform-surface py-3.5 pl-12 pr-4 text-sm text-platform-text outline-none transition placeholder:text-platform-muted focus:border-platform-primary focus:ring-4 focus:ring-platform-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-sm font-bold text-platform-secondary"
              >
                Password
              </label>

              <button
                type="button"
                onClick={() =>
                  setMessage("Fitur lupa password belum tersedia.")
                }
                className="text-xs font-bold text-platform-primary transition hover:text-platform-secondary"
              >
                Lupa password?
              </button>
            </div>

            <div className="relative">
              <LockKeyhole
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-platform-muted"
              />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setMessage("");
                }}
                placeholder="Masukkan password"
                autoComplete="current-password"
                required
                disabled={loading || googleLoading}
                className="w-full rounded-xl border border-platform-border bg-platform-surface py-3.5 pl-12 pr-12 text-sm text-platform-text outline-none transition placeholder:text-platform-muted focus:border-platform-primary focus:ring-4 focus:ring-platform-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                disabled={loading || googleLoading}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-platform-muted transition hover:text-platform-secondary"
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {/* MESSAGE */}
          {message && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {message}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading || googleLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-platform-primary py-3.5 text-sm font-extrabold text-white shadow-lg shadow-platform-primary/20 transition hover:bg-platform-secondary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                Masuk ke Akun
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* DIVIDER */}
        <div className="relative my-7">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-platform-border" />
          </div>

          <div className="relative flex justify-center">
            <span className="bg-platform-background px-4 text-xs font-semibold text-platform-muted">
              ATAU
            </span>
          </div>
        </div>

        {/* GOOGLE LOGIN */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading || googleLoading}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-platform-border bg-platform-surface py-3.5 text-sm font-bold text-platform-secondary transition hover:bg-platform-background disabled:cursor-not-allowed disabled:opacity-60"
        >
          {googleLoading ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 3.06 13.22l7.98 6.19C12.91 13.72 18.02 9.5 24 9.5Z"
                transform="translate(0 4)"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.27 5.64c4.24-3.91 7.52-9.66 7.52-17.29Z"
              />
              <path
                fill="#FBBC05"
                d="M10.99 28.41a14.5 14.5 0 0 1 0-9.82l-7.98-6.19a23.98 23.98 0 0 0 0 22.2l7.98-6.19Z"
                transform="translate(0 4)"
              />
              <path
                fill="#34A853"
                d="M24 48c6.47 0 11.9-2.13 15.86-5.8l-7.27-5.64c-2.02 1.35-4.6 2.15-8.59 2.15-5.98 0-11.09-4.22-12.96-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z"
              />
            </svg>
          )}
          Lanjutkan dengan Google
        </button>

        {/* REGISTER LINK */}
        <p className="mt-8 text-center text-sm text-platform-muted">
          Belum memiliki akun?{" "}
          <Link
            to="/register"
            className="font-extrabold text-platform-primary transition hover:text-platform-secondary"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
