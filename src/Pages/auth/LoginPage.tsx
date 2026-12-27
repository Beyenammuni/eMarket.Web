import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail, ShoppingBag, Store } from "lucide-react";
import { login as loginApi } from "../../api/auth.api";
import { useAuth } from "../../auth/AuthContext";
import { saveActiveRole, saveUserId } from "../../api/auth.storage";
import AuthLayout from "../../layouts/AuthLayout";
import Button from "../../shared/ui/Button";
import { Input } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";
import { getRolesFromToken } from "../../auth/token-roles";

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
      const roles = getRolesFromToken(response.accessToken);

      let selectedRole: ReturnType<typeof getRolesFromToken>[number];

      if (roles.includes("Admin")) {
        selectedRole = "Admin";
      } else if (roles.includes("SuperAdmin")) {
        selectedRole = "SuperAdmin";
      } else {
        selectedRole = loginAs === "seller" ? "Seller" : "Customer";

        if (!roles.includes(selectedRole)) {
          setError(
            loginAs === "seller"
              ? "Bu hesabın satıcı yetkisi bulunmuyor."
              : "Bu hesabın müşteri yetkisi bulunmuyor.",
          );
          return;
        }
      }

      saveUserId(response.userId);
      saveActiveRole(selectedRole);
      login(response.accessToken, selectedRole);

      if (selectedRole === "Admin" || selectedRole === "SuperAdmin") {
        navigate("/admin", { replace: true });
      } else if (selectedRole === "Seller") {
        navigate("/dashboard", { replace: true });
      } else {
        navigate(
          searchParams.get("next") === "/seller/register"
            ? "/seller/register"
            : "/customer/businesses",
          { replace: true },
        );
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
    } catch {
      setError("E-posta veya şifre hatalı. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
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
          Tekrar hoş geldin
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Devam etmek için hesabına giriş yap.
        </p>
      </div>

      {/* Role selector */}
      <div
        role="group"
        aria-label="Giriş tipi"
        className="mb-6 grid grid-cols-2 gap-1.5 rounded-[12px] bg-mist p-1.5"
      >
        <button
          type="button"
          onClick={() => setLoginAs("customer")}
          aria-pressed={loginAs === "customer"}
          className={`flex items-center justify-center gap-2 rounded-[10px] px-3 py-2.5 text-sm font-semibold transition-colors ${
            loginAs === "customer"
              ? "bg-paper text-pine-800 shadow-soft"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <ShoppingBag size={16} />
          Müşteri
        </button>
        <button
          type="button"
          onClick={() => setLoginAs("seller")}
          aria-pressed={loginAs === "seller"}
          className={`flex items-center justify-center gap-2 rounded-[10px] px-3 py-2.5 text-sm font-semibold transition-colors ${
            loginAs === "seller"
              ? "bg-paper text-pine-800 shadow-soft"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Store size={16} />
          Satıcı
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4.5">
        <Input
          id="email"
          type="email"
          label="E-posta adresi"
          autoComplete="email"
          placeholder="ornek@email.com"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          leadingIcon={<Mail size={17} />}
        />

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-[13px] font-semibold text-ink-soft">Şifre</span>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-pine-700 transition-colors hover:text-pine-800"
            >
              Şifremi unuttum
            </Link>
          </div>
          <div className="relative">
            <LockKeyhole
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
            />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Şifrenizi girin"
              required
              className="h-10.5 w-full rounded-[10px] border border-line bg-paper pl-10 pr-11 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-ink-faint transition-colors hover:text-ink"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {error && <Banner tone="danger">{error}</Banner>}

        <Button type="submit" size="lg" block loading={isLoading}>
          {isLoading ? "Giriş yapılıyor..." : "Giriş Yap"}
        </Button>
      </form>

      <div className="mt-6 border-t border-line pt-5">
        <div className="mb-5 flex items-start gap-3 rounded-[12px] border border-pine-100 bg-pine-50/70 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-paper text-pine-700">
            <Store size={19} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">Pazora mağazanı aç</p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              Satıcı hesabı oluştur, işletmeni kaydet ve mağazanı Pazora'da büyüt.
            </p>
            <Link
              to="/register?as=seller"
              className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-pine-800 transition-colors hover:text-pine-900"
            >
              Satıcı Ol <Store size={14} />
            </Link>
          </div>
        </div>

        <p className="text-center text-sm text-ink-muted">
          Henüz hesabın yok mu?{" "}
          <Link to="/register" className="font-semibold text-pine-700 transition-colors hover:text-pine-800">
            Hemen kayıt ol
          </Link>
        </p>
      </div>

      <p className="mt-5 text-center text-xs leading-5 text-ink-faint">
        Giriş yaparak Pazora'nın kullanım koşullarını ve gizlilik politikasını kabul etmiş olursun.
      </p>
    </AuthLayout>
  );
}
