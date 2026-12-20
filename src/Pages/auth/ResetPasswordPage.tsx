
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import PazoraLogo from "../../components/brand/PazoraLogo";
import { resetPassword as resetPasswordApi } from "../../api/auth.api";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token") ?? "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Bağlantı geçersiz veya eksik. Lütfen yeni bir şifre sıfırlama bağlantısı isteyin.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Şifreniz en az 8 karakter olmalıdır.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Şifreler eşleşmiyor.");
      return;
    }

    setLoading(true);

    try {
      await resetPasswordApi({
        token,
        newPassword,
        confirmPassword,
      });

      setSuccess(true);
    } catch (err: any) {
      const data = err?.response?.data;
      const message =
        typeof data === "string"
          ? data
          : data?.detail || data?.title || data?.message;

      setError(
        message === "Invalid or expired password reset token."
          ? "Şifre sıfırlama bağlantısının süresi dolmuş veya bağlantı geçersiz."
          : message === "Password and confirmation password do not match."
            ? "Şifreler eşleşmiyor."
            : message === "You cannot reuse your current password."
              ? "Yeni şifreniz mevcut şifrenizle aynı olamaz."
              : "Yeni şifreniz mevcut şifrenizle aynı olamaz."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pazora-auth-page pazora-auth-recovery min-h-screen bg-[#f7f9f6] text-gray-900">
      <header className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to="/" aria-label="Pazora ana sayfa">
          <PazoraLogo />
        </Link>

        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-700"
        >
          <ArrowLeft size={16} />
          Giriş yap
        </Link>
      </header>

      <main className="pazora-auth-content mx-auto grid max-w-7xl items-center gap-10 px-5 pb-12 pt-4 sm:px-8 lg:min-h-[calc(100vh-80px)] lg:grid-cols-2 lg:gap-16 lg:py-12">
        <section className="hidden lg:block">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-green-100 bg-white px-4 py-2 text-sm font-medium text-green-700">
            <ShieldCheck size={17} />
            Güvenli hesap yönetimi
          </div>

          <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight text-gray-900 xl:text-5xl">
            Hesabınıza
            <span className="text-green-600"> yeniden </span>
            güvenle erişin.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-7 text-gray-500">
            Yeni bir şifre belirleyin ve Pazora alışveriş deneyiminize kaldığınız
            yerden devam edin.
          </p>

          <div className="mt-9 flex items-start gap-4 border-t border-gray-200 pt-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
              <LockKeyhole size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">
                Hesabınız sizin kontrolünüzde
              </h2>
              <p className="mt-1 text-sm leading-6 text-gray-500">
                Güçlü ve daha önce kullanmadığınız bir şifre seçmenizi öneririz.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <h1 className="text-2xl font-bold tracking-tight">
              Şifrenizi yenileyin
            </h1>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Yeni şifrenizi belirleyerek hesabınıza yeniden erişin.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-[0_12px_40px_rgba(20,50,20,0.06)] sm:p-8">
            {success ? (
              <div className="py-5 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <CheckCircle2 size={30} />
                </div>

                <h2 className="mt-5 text-xl font-bold text-gray-900">
                  Şifreniz güncellendi
                </h2>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  Yeni şifrenizle hesabınıza giriş yapabilirsiniz.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/login", { replace: true })}
                  className="mt-6 w-full rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition hover:bg-green-700"
                >
                  Giriş yap
                </button>
              </div>
            ) : (
              <>
                <div className="mb-7">
                  <h2 className="text-2xl font-bold tracking-tight">
                    Yeni şifre oluştur
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Hesabınızı korumak için güçlü bir şifre belirleyin.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                  >
                    {error}
                    {!token && (
                      <div className="mt-2">
                        <Link
                          to="/forgot-password"
                          className="font-semibold underline"
                        >
                          Yeni bağlantı iste
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="newPassword"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Yeni şifre
                    </label>

                    <div className="relative">
                      <LockKeyhole
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        id="newPassword"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="En az 8 karakter"
                        minLength={8}
                        required
                        className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-12 text-sm outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-500/10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Yeni şifre tekrar
                    </label>

                    <div className="relative">
                      <LockKeyhole
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Yeni şifrenizi tekrar girin"
                        minLength={8}
                        required
                        className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-12 text-sm outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-500/10"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword((value) => !value)
                        }
                        aria-label={
                          showConfirmPassword ? "Şifreyi gizle" : "Şifreyi göster"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Kaydediliyor..." : "Şifremi sıfırla"}
                  </button>
                </form>
              </>
            )}
          </div>

          <p className="mt-5 text-center text-xs leading-5 text-gray-400">
            Güvenli alışveriş, günlük ihtiyaçlar ve daha fazlası.
            <span className="font-semibold text-green-700"> Pazora</span>
          </p>
        </section>
      </main>
    </div>
  );
}
