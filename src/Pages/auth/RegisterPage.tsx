
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ShoppingBag,
  Store,
} from "lucide-react";
import { register as registerApi } from "../../api/auth.api";
import PazoraLogo from "../../components/brand/PazoraLogo";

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

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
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
      const responseData =
        typeof err === "object" &&
        err !== null &&
        "response" in err
          ? (err as { response?: { data?: unknown } }).response?.data
          : null;
let message =
        "Kayıt oluşturulamadı. Bilgilerini kontrol edip tekrar dene.";
if (typeof responseData === "string") {
        message = responseData;
      } else if (
        typeof responseData === "object" &&
        responseData !== null
      ) {
        const data = responseData as Record<string, unknown>;
        const candidate = data.detail ?? data.title ?? data.message;
if (typeof candidate === "string") {
          message = candidate;
        } else if (data.errors && typeof data.errors === "object") {
          message = Object.values(
            data.errors as Record<string, unknown>
          )
            .flatMap((value) =>
              Array.isArray(value) ? value : [value]
            )
            .filter(
              (value): value is string => typeof value === "string"
            )
            .join(" ");
        }
      }

const translations: Record<string, string> = {
  "Email is already registered.":
    "Bu e-posta adresi zaten kayıtlı.",

  "Invalid phone number.":
    "Geçersiz telefon numarası. Lütfen geçerli bir telefon numarası girin.",

  "Username is already taken.":
    "Bu kullanıcı adı zaten kullanılıyor.",

  "Invalid email address.":
    "Geçerli bir e-posta adresi girin.",

  "Password and confirmation password do not match.":
    "Şifre ve şifre tekrarı birbiriyle eşleşmiyor.",

  "Password does not meet requirements.":
    "Şifreniz güvenlik gereksinimlerini karşılamıyor.",

  "Password must be at least 8 characters.":
    "Şifreniz en az 8 karakter olmalıdır.",

  "User not found.":
    "Kullanıcı bulunamadı.",

  "Invalid credentials.":
    "E-posta veya şifre hatalı.",

  "Invalid password.":
    "Şifre hatalı.",

  "Registration failed.":
    "Kayıt işlemi başarısız oldu.",

  "An error occurred.":
    "Bir hata oluştu. Lütfen tekrar deneyin.",

  "A user with this email already exists.":
    "Bu e-posta adresiyle kayıtlı bir hesap zaten mevcut.",

  "A user with this username already exists.":
    "Bu kullanıcı adıyla kayıtlı bir hesap zaten mevcut.",
};

setError(translations[message.trim()] ?? message);
    } finally {
      setIsLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-4 focus:ring-green-600/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  return (
    <main className="pazora-auth-page pazora-auth-register min-h-screen bg-[#f7f9f6] text-gray-900">
      <header className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to="/" aria-label="Pazora ana sayfa" className="inline-flex">
          <PazoraLogo />
        </Link>

        <Link
          to="/"
          className="flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-700"
        >
          <ArrowLeft size={16} />
          Ana sayfaya dön
        </Link>
      </header>

      <section className="mx-auto grid max-w-7xl items-start gap-10 px-5 py-8 sm:px-8 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-2 lg:items-center lg:gap-20 lg:py-12">
        {/* القسم التعريفي نفسه الموجود في LoginPage */}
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

          <div className="mt-10 grid max-w-lg grid-cols-2 gap-4">
            <div className="border border-gray-200 bg-white p-5">
              <ShoppingBag className="mb-3 text-green-600" size={25} />
              <h3 className="font-semibold text-gray-900">
                Kolay Alışveriş
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                Farklı mağazaları keşfet, ihtiyaçlarını tek yerden sipariş et.
              </p>
            </div>

            <div className="border border-gray-200 bg-white p-5">
              <Store className="mb-3 text-orange-500" size={25} />
              <h3 className="font-semibold text-gray-900">
                Sana Özel Abonelik
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                İhtiyaçlarını planla, düzenli teslimat kolaylığından yararlan.
              </p>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3 border-t border-gray-200 pt-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100">
              <Store className="text-green-600" size={22} />
            </div>
            <p className="text-sm leading-6 text-gray-500">
              <span className="font-semibold text-gray-800">
                Yerel mağazalar, kapında.
              </span>
              <br />
              Pazora ile alışverişin daha kolay.
            </p>
          </div>
        </div>

        {/* بطاقة التسجيل */}
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-800 lg:hidden">
              <UserRound size={23} />
            </div>

            <h2 className="text-3xl font-bold tracking-tight">
              {isSellerSignup ? "Satıcı hesabını oluştur" : "Aramıza katıl"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              {isSellerSignup
                ? "Bu aşamada kişisel kullanıcı hesabını oluşturuyorsun. İşletme ve mağaza bilgilerini sonraki adımda ayrı olarak gireceksin."
                : "Hesabını oluştur, Pazora ile alışverişe başla."}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-[0_12px_40px_rgba(20,50,20,0.06)] sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="firstName" className={labelClass}>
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
                    className="w-full rounded-xl border border-gray-200 px-3 py-3.5 text-sm outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
                  />
                </div>

                <div>
                  <label htmlFor="lastName" className={labelClass}>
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
                    className="w-full rounded-xl border border-gray-200 px-3 py-3.5 text-sm outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="username" className={labelClass}>
                  Kullanıcı adı
                </label>
                <div className="relative">
                  <UserRound
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="username"
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Kullanıcı adın"
                    autoComplete="username"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  E-posta adresi
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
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
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phoneNumber" className={labelClass}>
                  Telefon numarası
                </label>
                <div className="relative">
                  <Phone
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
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
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className={labelClass}>
                  Şifre
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Şifrenizi girin"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className={labelClass}>
                  Şifreyi tekrar gir
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Şifrenizi tekrar girin"
                    autoComplete="new-password"
                    required
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((value) => !value)
                    }
                    aria-label={
                      showConfirmPassword ? "Şifreyi gizle" : "Şifreyi göster"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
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
                className="flex w-full cursor-pointer items-center justify-center rounded-xl bg-green-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-700/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Hesap oluşturuluyor..." : "Hesap Oluştur"}
              </button>
            </form>

            <div className="mt-6 border-t border-gray-100 pt-5 text-center">
              {!isSellerSignup && (
                <div className="mb-5 rounded-xl border border-green-100 bg-green-50/70 p-4 text-left">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-700"><Store size={20} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-900">Mağazanı Pazora'ya taşı</p>
                      <p className="mt-1 text-xs leading-5 text-gray-600">Satıcı olarak kayıt ol, işletme bilgilerini ekle ve başvurunu gönder.</p>
                      <Link to="/register?as=seller" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-green-800 transition hover:text-green-950">Satıcı olarak kayıt ol <Store size={15} /></Link>
                    </div>
                  </div>
                </div>
              )}
              {isSellerSignup && (
                <p className="mb-5 rounded-xl border border-green-100 bg-green-50/70 p-4 text-left text-xs leading-5 text-green-900">
                  Önce kullanıcı hesabını oluşturacaksın. Ardından giriş yaparak mağaza ve işletme bilgilerini ekleyip satıcı başvurunu tamamlayabilirsin.
                </p>
              )}
              <p className="text-sm text-gray-500">
                Zaten hesabın var mı?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-green-700 transition hover:text-green-900"
                >
                  Giriş yap
                </Link>
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs leading-5 text-gray-400">
            Kayıt olarak Pazora'nın kullanım koşullarını ve gizlilik
            politikasını kabul etmiş olursun.
          </p>
        </div>
      </section>
    </main>
  );
}
