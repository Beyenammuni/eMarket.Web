import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CircleCheck, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";
import Button from "../../shared/ui/Button";
import { Banner } from "../../shared/ui/States";
import { resetPassword as resetPasswordApi } from "../../api/auth.api";
import { getApiErrorMessage } from "../../shared/lib/api-error";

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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!token) {
      setError(
        "Bağlantı geçersiz veya eksik. Lütfen yeni bir şifre sıfırlama bağlantısı isteyin.",
      );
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
      await resetPasswordApi({ token, newPassword, confirmPassword });
      setSuccess(true);
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, "");
      setError(
        message === "Invalid or expired password reset token."
          ? "Şifre sıfırlama bağlantısının süresi dolmuş veya bağlantı geçersiz."
          : message === "Password and confirmation password do not match."
            ? "Şifreler eşleşmiyor."
            : message ||
                "Şifre sıfırlanamadı. Bağlantının geçerli olduğundan emin olup tekrar deneyin.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <AuthLayout
        title={
          <>
            Şifren güncellendi,
            <span className="block text-pine-700">alışverişe devam.</span>
          </>
        }
      >
        <div className="py-4 text-center">
          <span className="mx-auto flex h-13 w-13 items-center justify-center rounded-[16px] bg-pine-50 text-pine-600">
            <CircleCheck size={26} />
          </span>
          <h3 className="mt-4 text-lg font-bold tracking-tight text-ink">İşlem tamam</h3>
          <p className="mt-3 text-sm leading-6 text-ink-muted">
            Şifren başarıyla sıfırlandı. Yeni şifrenle giriş yapabilirsin.
          </p>
          <Button size="lg" block className="mt-6" onClick={() => navigate("/login")}>
            Giriş yap
          </Button>
        </div>
      </AuthLayout>
    );
  }

  const fields: Array<{
    id: "newPassword" | "confirmPassword";
    label: string;
    value: string;
    show: boolean;
    onToggle: () => void;
    onChange: (value: string) => void;
  }> = [
    {
      id: "newPassword",
      label: "Yeni şifre",
      value: newPassword,
      show: showPassword,
      onToggle: () => setShowPassword((value) => !value),
      onChange: setNewPassword,
    },
    {
      id: "confirmPassword",
      label: "Yeni şifreyi tekrar gir",
      value: confirmPassword,
      show: showConfirmPassword,
      onToggle: () => setShowConfirmPassword((value) => !value),
      onChange: setConfirmPassword,
    },
  ];

  return (
    <AuthLayout
      title={
        <>
          Yeni bir şifre belirle,
          <span className="block text-pine-700">hesabına güvenle devam et.</span>
        </>
      }
      description="Bağlantıdaki talimata göre şifreni yenileyerek alışverişe kaldığın yerden devam edebilirsin."
    >
      <div className="mb-7">
        <h2 className="text-[26px] font-extrabold tracking-[-0.035em] text-ink">
          Şifreni yenile
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Yeni şifren en az 8 karakter olmalı ve iki alanda aynı olmalı.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4.5">
        {fields.map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
              {field.label}
            </label>
            <div className="relative">
              <LockKeyhole
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
              />
              <input
                id={field.id}
                type={field.show ? "text" : "password"}
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
                className="h-10.5 w-full rounded-[10px] border border-line bg-paper pl-10 pr-11 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
              />
              <button
                type="button"
                onClick={field.onToggle}
                aria-label={field.show ? "Şifreyi gizle" : "Şifreyi göster"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-faint transition-colors hover:text-ink"
              >
                {field.show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
        ))}

        {error && <Banner tone="danger">{error}</Banner>}

        <Button type="submit" size="lg" block loading={loading}>
          {loading ? "Kaydediliyor..." : "Şifreyi güncelle"}
        </Button>
      </form>

      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-ink-faint">
        <ShieldCheck size={14} />
        Bağlantı geçersizse yeni bir sıfırlama talebi oluşturabilirsin.

        <Link
          to="/forgot-password"
          className="font-semibold text-pine-700 transition-colors hover:text-pine-800"
        >
          Yeni bağlantı iste
        </Link>
      </div>

      <p className="mt-4 text-center text-sm text-ink-muted">
        <Link to="/login" className="font-semibold text-pine-700 transition-colors hover:text-pine-800">
          Giriş sayfasına dön
        </Link>
      </p>
    </AuthLayout>
  );
}
