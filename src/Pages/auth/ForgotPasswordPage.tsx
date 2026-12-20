
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, CheckCircle2, LoaderCircle } from "lucide-react";
import { forgotPassword as forgotPasswordApi } from "../../api/auth.api";
import PazoraLogo from "../../components/brand/PazoraLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsLoading(true);

    try {
      const response = await forgotPasswordApi({ email });

      setSuccessMessage(
        response.message ||
          "E-posta adresin kayıtlıysa şifre sıfırlama talimatları gönderilecektir."
      );
    } catch {
      setError(
        "İşlem şu anda tamamlanamadı. Lütfen daha sonra tekrar deneyin."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="pazora-auth-page pazora-auth-recovery min-h-screen bg-[#f7f9f6] text-gray-900">
      <header className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to="/" aria-label="Pazora ana sayfa" className="inline-flex">
          <PazoraLogo />
        </Link>

        <Link
          to="/login"
          className="flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-700"
        >
          <ArrowLeft size={16} />
          Giriş sayfasına dön
        </Link>
      </header>

      <section className="pazora-auth-content mx-auto grid min-h-[calc(100vh-5rem)] max-w-7xl items-center gap-10 px-5 py-8 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-12">
        <div className="hidden lg:block">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-green-100 bg-white px-4 py-2 text-sm font-medium text-green-700">
            <span className="h-2 w-2 rounded-full bg-green-600" />
             Türkiye'de alışverişin yeni adresi
          </div>

          <h1 className="max-w-xl text-5xl font-bold leading-tight tracking-tight text-gray-900 xl:text-6xl">
            Pazara Gitme,
            <span className="mt-2 block text-green-600">
              Pazora Kapına Gelsin!
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-gray-500">
            Günlük ihtiyaçlarını evinden çıkmadan keşfet.
            Sevdiğin mağazalardan sipariş ver, alışverişin
            kapına gelsin.
          </p>

          <div className="mt-9 border-l-2 border-orange-500 pl-5">
            <h2 className="text-xl font-semibold text-gray-900">
              Daha Kolay Alışveriş, Düzenli Teslimat
            </h2>
            <p className="mt-2 max-w-lg leading-7 text-gray-500">
              Aboneliğini oluştur, ihtiyaçlarını belirle;
              günlük hayatını kolaylaştıran ürünler planlı
              teslimatlarla kapına gelsin.
            </p>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-800 lg:hidden">
              <Mail size={23} />
            </div>

            <h2 className="text-3xl font-bold tracking-tight">
              Şifreni mi unuttun?
            </h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              E-posta adresini gir. Şifreni sıfırlamak için
              sonraki adımları paylaşalım.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-[0_12px_40px_rgba(20,50,20,0.06)] sm:p-8">
            {successMessage ? (
              <div className="py-4 text-center">
                <CheckCircle2
                  size={42}
                  className="mx-auto text-green-600"
                />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  Talebin alındı
                </h3>
                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {successMessage}
                </p>
                <Link
                  to="/login"
                  className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-green-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-green-700"
                >
                  Giriş sayfasına dön
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    E-posta adresi
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="ornek@email.com"
                      required
                      className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
                    />
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-700/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Gönderiliyor...
                    </>
                  ) : (
                    "Şifre sıfırlama bağlantısı iste"
                  )}
                </button>
              </form>
            )}

            <div className="mt-6 border-t border-gray-100 pt-5 text-center">
              <p className="text-sm text-gray-500">
                Şifreni hatırladın mı?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-green-700 transition hover:text-green-900"
                >
                  Giriş yap
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
