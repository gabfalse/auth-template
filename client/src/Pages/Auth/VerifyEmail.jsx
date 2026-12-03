import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import {
  ArrowRight,
  Mail,
  ShieldCheck,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import AuthLayout from "../../Layouts/AuthLayout";
import api from "../../Service/Api";

export default function VerifyEmail() {
  const navigate = useNavigate();
  const location = useLocation();

  // Email hanya diperoleh dari navigasi setelah registrasi.
  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((current) => current - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  function handleOtpChange(event) {
    const value = event.target.value.replace(/\D/g, "").slice(0, 6);

    setOtp(value);
    setMessage("");
  }

  async function handleVerify(event) {
    event.preventDefault();

    setMessage("");
    setMessageType("error");

    if (!/^\d{6}$/.test(otp)) {
      setMessage("Masukkan kode OTP 6 digit.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/email-verification/verify", {
        email,
        otp,
      });

      setMessage(response.data.message || "Email berhasil diverifikasi.");

      setMessageType("success");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1200);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Verifikasi gagal. Silakan periksa kode OTP.",
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setMessage("");
    setMessageType("error");
    setResending(true);

    try {
      const response = await api.post("/auth/email-verification/request", {
        email,
      });

      setMessage(
        response.data.message || "Kode verifikasi baru berhasil dikirim.",
      );

      setMessageType("success");
      setOtp("");
      setCountdown(60);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Kode verifikasi gagal dikirim.";

      setMessage(errorMessage);

      const remainingSeconds = error.response?.data?.remainingSeconds;

      if (remainingSeconds) {
        setCountdown(remainingSeconds);
      }
    } finally {
      setResending(false);
    }
  }

  // Proteksi akses langsung ke halaman verifikasi.
  if (!email || typeof email !== "string") {
    return <Navigate to="/register" replace />;
  }

  return (
    <AuthLayout>
      <div>
        {/* HEADER */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-platform-primary/10 text-platform-primary">
            <ShieldCheck size={32} />
          </div>

          <span className="text-sm font-bold uppercase tracking-wider text-platform-primary">
            Email Verification
          </span>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-platform-secondary">
            Verifikasi Email
          </h2>

          <p className="mt-3 text-sm leading-6 text-platform-muted">
            Masukkan kode verifikasi 6 digit yang telah kami kirimkan ke email
            berikut.
          </p>
        </div>

        {/* EMAIL */}
        <div className="mb-5">
          <label className="mb-2 block text-sm font-bold text-platform-secondary">
            Email tujuan
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-platform-border bg-platform-surface px-4 py-3.5">
            <Mail size={18} className="shrink-0 text-platform-muted" />

            <span className="break-all text-sm font-semibold text-platform-secondary">
              {email}
            </span>
          </div>
        </div>

        {/* OTP FORM */}
        <form onSubmit={handleVerify} className="space-y-5">
          <div>
            <label
              htmlFor="otp"
              className="mb-2 block text-sm font-bold text-platform-secondary"
            >
              Kode OTP
            </label>

            <input
              id="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otp}
              onChange={handleOtpChange}
              placeholder="000000"
              maxLength={6}
              required
              disabled={loading}
              className="w-full rounded-xl border border-platform-border bg-platform-surface px-4 py-5 text-center text-3xl font-extrabold tracking-[0.5em] text-platform-secondary outline-none transition placeholder:text-platform-muted/40 focus:border-platform-primary focus:ring-4 focus:ring-platform-primary/10 disabled:opacity-60"
            />

            <p className="mt-2 text-xs text-platform-muted">
              Kode berlaku selama 5 menit dan maksimal 5 kali percobaan.
            </p>
          </div>

          {/* MESSAGE */}
          {message && (
            <div
              role={messageType === "error" ? "alert" : "status"}
              className={`rounded-xl border p-3 text-sm ${
                messageType === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {message}
            </div>
          )}

          {/* VERIFY BUTTON */}
          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-platform-primary py-3.5 text-sm font-extrabold text-white shadow-lg shadow-platform-primary/20 transition hover:bg-platform-secondary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Memverifikasi...
              </>
            ) : (
              <>
                Verifikasi Email
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* RESEND */}
        <div className="mt-6 text-center">
          <p className="mb-3 text-sm text-platform-muted">
            Belum menerima kode verifikasi?
          </p>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending || loading || countdown > 0}
            className="inline-flex items-center gap-2 text-sm font-extrabold text-platform-primary transition hover:text-platform-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resending ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <RefreshCw size={16} />
            )}

            {resending
              ? "Mengirim kode..."
              : countdown > 0
                ? `Kirim ulang dalam ${countdown} detik`
                : "Kirim ulang kode"}
          </button>
        </div>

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
