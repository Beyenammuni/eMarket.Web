import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail, ArrowLeft, Store, ShoppingBag } from "lucide-react";
import { login as loginApi } from "../../api/auth.api";
import { useAuth } from "../../auth/AuthContext";
import { saveActiveRole, saveUserId } from "../../api/auth.storage";
import PazoraLogo from "../../components/brand/PazoraLogo";


import type { ActiveRole } from "../../api/auth.storage";

function getRolesFromToken(token: string): ActiveRole[] {
  try {
    const payload = token.split(".")[1];
    if (!payload) return [];

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

    const claims = JSON.parse(
      atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="))
    );

    const roleClaim =
      claims.role ??
      claims.roles ??
      claims["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];

    const roles: string[] = Array.isArray(roleClaim)
      ? roleClaim
      : typeof roleClaim === "string"
        ? [roleClaim]
        : [];

    const validRoles: ActiveRole[] = [
      "Admin",
      "SuperAdmin",
      "Seller",
      "Customer",
      "DeliveryDriver",
      "StoreManager",
    ];

    return roles.filter(
      (role): role is ActiveRole =>
        validRoles.includes(role as ActiveRole)
    );
  } catch {
    return [];
  }
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [loginAs, setLoginAs] = useState<"customer" | "seller">("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);


async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  setError("");
  setIsLoading(true);

  try {
    const response = await loginApi({ email, password });
    const tokenRoles = getRolesFromToken(response.accessToken);
    const roles = response.roles?.length
      ? response.roles.filter((role): role is ActiveRole =>
          ["Admin", "SuperAdmin", "Seller", "Customer", "DeliveryDriver", "StoreManager"].includes(role)
        )
      : tokenRoles;

    let selectedRole: ActiveRole;

    if (roles.includes("SuperAdmin")) {
      selectedRole = "SuperAdmin";
    } else if (roles.includes("Admin")) {
      selectedRole = "Admin";
    } else if (loginAs === "seller") {
      selectedRole = roles.includes("Seller")
        ? "Seller"
        : roles.includes("StoreManager")
          ? "StoreManager"
          : "Seller";

      if (!roles.includes(selectedRole)) {
        setError("Bu hesapta satıcı yetkisi bulunmuyor. Mağaza onayı tamamlandıktan sonra tekrar giriş yapabilirsiniz.");
        return;
      }
    } else {
      selectedRole = "Customer";

      if (!roles.includes(selectedRole)) {
        setError("Bu hesabın müşteri yetkisi bulunmuyor.");
        return;
      }
    }

    saveUserId(response.userId);
    saveActiveRole(selectedRole);
    login(response.accessToken, selectedRole, roles);

    if (selectedRole === "Admin" || selectedRole === "SuperAdmin") {
      navigate("/admin", { replace: true });
    } else if (selectedRole === "Seller" || selectedRole === "StoreManager") {
      navigate("/dashboard", { replace: true });
    } else {
      navigate(searchParams.get("next") === "/seller/register" ? "/seller/register" : "/customer/businesses", { replace: true });
    }
  } catch {
    setError("E-posta veya şifre hatalı. Lütfen tekrar deneyin.");
  } finally {
    setIsLoading(false);
  }
}

  return (
    <main className="pazora-auth-page pazora-auth-login min-h-screen bg-[#f7f9f6] text-gray-900">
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

      <section className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-7xl items-center gap-10 px-5 py-8 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-12">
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

        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-800 lg:hidden">
              <LockKeyhole size={23} />
            </div>
            <h2 className="text-3xl font-bold tracking-tight">Tekrar hoş geldin</h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              Devam etmek için hesabına giriş yap.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-[0_12px_40px_rgba(20,50,20,0.06)] sm:p-8">
            <div className="mb-7 grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1.5">
              <button
                type="button"
                onClick={() => setLoginAs("customer")}
                className={`flex items-center cursor-pointer justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
                  loginAs === "customer"
                    ? "bg-white text-green-800 shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <ShoppingBag size={17} />
                Müşteri
              </button>
              <button
                type="button"
                onClick={() => setLoginAs("seller")}
                className={`flex items-center cursor-pointer justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
                  loginAs === "seller"
                    ? "bg-white text-green-800 shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <Store size={17} />
                Satıcı
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-700">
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

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="password" className="text-sm font-semibold text-gray-700">
                    Şifre
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-green-700 transition hover:text-green-900"
                  >
                    Şifremi unuttum
                  </Link>
                </div>
                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Şifrenizi girin"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-11 pr-12 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                    className="absolute cursor-pointer right-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full cursor-pointer items-center justify-center rounded-xl bg-green-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-green-600 focus:outline-none focus:ring-4 focus:ring-green-700/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Giriş yapılıyor..." : "Giriş Yap"}
              </button>
            </form>

            <div className="mt-6 border-t border-gray-100 pt-5 text-center">
              <div className="mb-5 rounded-xl border border-green-100 bg-green-50/70 p-4 text-left">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-700"><Store size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900">Pazora mağazanı aç</p>
                    <p className="mt-1 text-xs leading-5 text-gray-600">Satıcı hesabı oluştur, işletmeni kaydet ve mağazanı Pazora'da büyüt.</p>
                    <Link to="/register?as=seller" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-green-800 transition hover:text-green-950">Satıcı Ol <Store size={15} /></Link>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-500">
                Henüz hesabın yok mu?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-green-700 transition hover:text-green-900"
                >
                  Hemen kayıt ol
                </Link>
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs leading-5 text-gray-400">
            Giriş yaparak Pazora'nın kullanım koşullarını ve gizlilik politikasını
            kabul etmiş olursun.
          </p>
        </div>
      </section>
    </main>
  );
}
