import { useState } from "react";
import { Link } from "react-router-dom";
import { CircleCheck, Mail } from "lucide-react";
import { forgotPassword as forgotPasswordApi } from "../../api/auth.api";
import AuthLayout from "../../layouts/AuthLayout";
import Button from "../../shared/ui/Button";
import { Banner } from "../../shared/ui/States";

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
          "E-posta adresin kayıtlıysa şifre sıfırlama talimatları gönderilecektir.",
      );
    } catch {
      setError("İşlem şu anda tamamlanamadı. Lütfen daha sonra tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout
      title={
        <>
          Şifreni mi unuttun?
          <span className="block text-pine-700">Tek adımda halledelim.</span>
        </>
      }
      description="E-posta adresini gir, şifreni sıfırlamak için sonraki adımları paylaşalım."
    >
      {successMessage ? (
        <div className="py-4 text-center">
          <span className="mx-auto flex h-13 w-13 items-center justify-center rounded-[16px] bg-pine-50 text-pine-600">
            <CircleCheck size={26} />
          </span>
          <h3 className="mt-4 text-lg font-bold tracking-tight text-ink">Talebin alındı</h3>
          <p className="mt-3 text-sm leading-6 text-ink-muted">{successMessage}</p>
          <Link
            to="/login"
            className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-pine-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-pine-800"
          >
            Giriş sayfasına dön
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-7">
            <h2 className="text-[26px] font-extrabold tracking-[-0.035em] text-ink">
              Şifreni mi unuttun?
            </h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              E-posta adresini gir. Şifreni sıfırlamak için sonraki adımları paylaşalım.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4.5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
                E-posta adresi
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
                />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="ornek@email.com"
                  autoComplete="email"
                  required
                  className="h-10.5 w-full rounded-[10px] border border-line bg-paper pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
                />
              </div>
            </div>

            {error && <Banner tone="danger">{error}</Banner>}

            <Button type="submit" size="lg" block loading={isLoading}>
              {isLoading ? "Gönderiliyor..." : "Sıfırlama talimatı gönder"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted">
            <Link to="/login" className="font-semibold text-pine-700 transition-colors hover:text-pine-800">
              Giriş sayfasına dön
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
