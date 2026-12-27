import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail, Phone, Store, UserRound } from "lucide-react";
import { register as registerApi } from "../../api/auth.api";
import AuthLayout from "../../layouts/AuthLayout";
import Button from "../../shared/ui/Button";
import { Banner } from "../../shared/ui/States";
import { getApiErrorMessage } from "../../shared/lib/api-error";

const ERROR_TRANSLATIONS: Record<string, string> = {
  "Email is already registered.": "Bu e-posta adresi zaten kayıtlı.",
  "Invalid phone number.": "Geçersiz telefon numarası. Lütfen geçerli bir telefon numarası girin.",
  "Username is already taken.": "Bu kullanıcı adı zaten kullanılıyor.",
  "Invalid email address.": "Geçerli bir e-posta adresi girin.",
  "Password and confirmation password do not match.":
    "Şifre ve şifre tekrarı birbiriyle eşleşmiyor.",
  "Password does not meet requirements.":
    "Şifreniz güvenlik gereksinimlerini karşılamıyor.",
  "Password must be at least 8 characters.":
    "Şifreniz en az 8 karakter olmalıdır.",
  "User not found.": "Kullanıcı bulunamadı.",
  "Invalid credentials.": "E-posta veya şifre hatalı.",
  "Invalid password.": "Şifre hatalı.",
  "Registration failed.": "Kayıt işlemi başarısız oldu.",
  "An error occurred.": "Bir hata oluştu. Lütfen tekrar deneyin.",
  "A user with this email already exists.":
    "Bu e-posta adresiyle kayıtlı bir hesap zaten mevcut.",
  "A user with this username already exists.":
    "Bu kullanıcı adıyla kayıtlı bir hesap zaten mevcut.",
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isSellerSignup = searchParams.get("as") === "seller";

  const [form, setForm] = useState({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Şifreler birbiriyle eşleşmiyor.");
      return;
    }

    setIsLoading(true);

    try {
      await registerApi(form);
      navigate(isSellerSignup ? "/login?next=/seller/register" : "/login", {
        state: {
          message: isSellerSignup
            ? "Hesabın oluşturuldu. Satıcı başvurunu tamamlamak için giriş yap."
            : "Kaydın başarıyla oluşturuldu. Giriş yapabilirsin.",
        },
      });
    } catch (err: unknown) {
      const raw = getApiErrorMessage(
        err,
        "Kayıt oluşturulamadı. Bilgilerini kontrol edip tekrar dene.",
      );
      setError(ERROR_TRANSLATIONS[raw.trim()] ?? raw);
    } finally {
      setIsLoading(false);
    }
  }

  const passwordFields: Array<{
    id: "password" | "confirmPassword";
    label: string;
    value: string;
    show: boolean;
    onToggle: () => void;
    placeholder: string;
  }> = [
    {
      id: "password",
      label: "Şifre",
      value: form.password,
      show: showPassword,
      onToggle: () => setShowPassword((value) => !value),
      placeholder: "Şifrenizi girin",
    },
    {
      id: "confirmPassword",
      label: "Şifreyi tekrar gir",
      value: form.confirmPassword,
      show: showConfirmPassword,
      onToggle: () => setShowConfirmPassword((value) => !value),
      placeholder: "Şifrenizi tekrar girin",
    },
  ];

  return (
    <AuthLayout
      title={
        <>
          Pazara gitme,
          <span className="block text-pine-700">Pazora kapına gelsin.</span>
        </>
      }
      description="Günlük ihtiyaçlarını evinden çıkmadan keşfet. Sevdiğin mağazalardan sipariş ver, aboneliklerini planla, alışverişin kapına gelsin."
    >
      <div className="mb-7">
        <h2 className="text-[26px] font-extrabold tracking-[-0.035em] text-ink">
          {isSellerSignup ? "Satıcı hesabını oluştur" : "Aramıza katıl"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          {isSellerSignup
            ? "Bu aşamada kişisel kullanıcı hesabını oluşturuyorsun. İşletme ve mağaza bilgilerini sonraki adımda ayrı olarak gireceksin."
            : "Hesabını oluştur, Pazora ile alışverişe başla."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4.5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="firstName" className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
              Ad
            </label>
            <input
              id="firstName"
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder="Adın"
              autoComplete="given-name"
              required
              className="h-10.5 w-full rounded-[10px] border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
            />
          </div>
          <div>
            <label htmlFor="lastName" className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
              Soyad
            </label>
            <input
              id="lastName"
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              placeholder="Soyadın"
              autoComplete="family-name"
              required
              className="h-10.5 w-full rounded-[10px] border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="username" className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
            Kullanıcı adı
          </label>
          <div className="relative">
            <UserRound
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
            />
            <input
              id="username"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="Kullanıcı adın"
              autoComplete="username"
              required
              className="h-10.5 w-full rounded-[10px] border border-line bg-paper pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
            />
          </div>
        </div>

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
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="ornek@email.com"
              autoComplete="email"
              required
              className="h-10.5 w-full rounded-[10px] border border-line bg-paper pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="phoneNumber" className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
            Telefon numarası
          </label>
          <div className="relative">
            <Phone
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
            />
            <input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              value={form.phoneNumber}
              onChange={handleChange}
              placeholder="05XX XXX XX XX"
              autoComplete="tel"
              required
              className="h-10.5 w-full rounded-[10px] border border-line bg-paper pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
            />
          </div>
        </div>

        {passwordFields.map((field) => (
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
                name={field.id}
                type={field.show ? "text" : "password"}
                value={field.value}
                onChange={handleChange}
                placeholder={field.placeholder}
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

        <Button type="submit" size="lg" block loading={isLoading}>
          {isLoading ? "Hesap oluşturuluyor..." : "Hesap Oluştur"}
        </Button>
      </form>

      <div className="mt-6 border-t border-line pt-5">
        {!isSellerSignup && (
          <div className="mb-5 flex items-start gap-3 rounded-[12px] border border-pine-100 bg-pine-50/70 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-paper text-pine-700">
              <Store size={19} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">Mağazanı Pazora'ya taşı</p>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                Satıcı olarak kayıt ol, işletme bilgilerini ekle ve başvurunu gönder.
              </p>
              <Link
                to="/register?as=seller"
                className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-pine-800 transition-colors hover:text-pine-900"
              >
                Satıcı olarak kayıt ol <Store size={14} />
              </Link>
            </div>
          </div>
        )}
        {isSellerSignup && (
          <Banner tone="pine" className="mb-5 text-left">
            Önce kullanıcı hesabını oluşturacaksın. Ardından giriş yaparak mağaza ve işletme
            bilgilerini ekleyip satıcı başvurunu tamamlayabilirsin.
          </Banner>
        )}
        <p className="text-center text-sm text-ink-muted">
          Zaten hesabın var mı?{" "}
          <Link to="/login" className="font-semibold text-pine-700 transition-colors hover:text-pine-800">
            Giriş yap
          </Link>
        </p>
      </div>

      <p className="mt-5 text-center text-xs leading-5 text-ink-faint">
        Kayıt olarak Pazora'nın kullanım koşullarını ve gizlilik politikasını kabul etmiş olursun.
      </p>
    </AuthLayout>
  );
}
