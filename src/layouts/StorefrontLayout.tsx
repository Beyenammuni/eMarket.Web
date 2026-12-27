import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  Home,
  Store,
  Package,
  Repeat,
  MapPin,
  LogOut,
  ChevronDown,
  Check,
  Plus,
  Leaf,
  UserRound,
  Sparkles,
} from "lucide-react";

import {
  getUserAddresses,
  type UserAddress,
} from "../api/users.api";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../context/CartContext";
import PazoraLogo from "../components/brand/PazoraLogo";
import StorefrontFooter from "../components/layout/StorefrontFooter";
import NotificationsMenu from "../shared/ui/NotificationsMenu";
import { getApiErrorMessage } from "../shared/lib/api-error";

const NAV_ITEMS = [
  { to: "/customer", label: "Ana Sayfa", icon: Home },
  { to: "/customer/businesses", label: "Mağazalar", icon: Store },
  { to: "/customer/smart-shopping", label: "Akıllı Alışveriş", icon: Sparkles },
  { to: "/customer/cart", label: "Sepetim", icon: ShoppingCart },
  { to: "/customer/orders", label: "Siparişlerim", icon: Package },
  { to: "/customer/subscriptions", label: "Aboneliklerim", icon: Repeat },
];

function AddressPickerModal({
  open,
  onClose,
  savedAddresses,
  loading,
  error,
  selectedAddress,
  onSelect,
  onAddNew,
}: {
  open: boolean;
  onClose: () => void;
  savedAddresses: UserAddress[];
  loading: boolean;
  error: string;
  selectedAddress: UserAddress | null;
  onSelect: (address: UserAddress) => void;
  onAddNew: () => void;
}) {
  const [draftId, setDraftId] = useState<string | null>(null);

  useEffect(() => {
    if (open) setDraftId(selectedAddress?.id ?? null);
  }, [open, selectedAddress]);

  if (!open) return null;

  const draft = savedAddresses.find((address) => address.id === draftId) ?? null;

  return (
    <div
      className="fixed inset-0 z-90 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="address-picker-title"
        className="flex max-h-[85svh] w-full max-w-lg flex-col overflow-hidden rounded-[20px] bg-paper shadow-pop"
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 id="address-picker-title" className="text-base font-bold tracking-tight text-ink">
              Teslimat adresi seç
            </h2>
            <p className="mt-0.5 text-[13px] text-ink-muted">
              Kayıtlı adreslerinizden birini seçin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink-muted transition-colors hover:bg-mist hover:text-ink"
          >
            <X size={18} />
          </button>
        </header>

        <div className="scroll-slim max-h-[55vh] space-y-2.5 overflow-y-auto p-5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-ink-muted">
              <Leaf size={18} className="animate-pulse text-pine-500" />
              Adresler yükleniyor...
            </div>
          ) : error ? (
            <p className="rounded-[10px] bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
              {error}
            </p>
          ) : savedAddresses.length === 0 ? (
            <div className="py-10 text-center">
              <MapPin size={30} className="mx-auto text-ink-faint" />
              <p className="mt-3 text-sm font-semibold text-ink">Henüz kayıtlı adresiniz yok</p>
              <p className="mt-1 text-[13px] text-ink-muted">
                Teslimat için yeni bir adres ekleyin.
              </p>
            </div>
          ) : (
            savedAddresses.map((address) => {
              const isSelected = draftId === address.id;
              return (
                <button
                  key={address.id}
                  type="button"
                  onClick={() => setDraftId(address.id)}
                  aria-pressed={isSelected}
                  className={`flex w-full items-start gap-3 rounded-[12px] border p-4 text-left transition-colors ${
                    isSelected
                      ? "border-pine-500 bg-pine-50"
                      : "border-line hover:border-pine-300 hover:bg-mist/60"
                  }`}
                >
                  <MapPin size={19} className="mt-0.5 shrink-0 text-pine-600" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                      {address.title}
                      {address.isDefault && (
                        <span className="rounded-full bg-pine-100 px-2 py-0.5 text-[10px] font-bold text-pine-700">
                          Varsayılan
                        </span>
                      )}
                    </span>
                    <span className="mt-1 block text-sm text-ink-soft">{address.fullName}</span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-ink-muted">
                      {[
                        address.addressLine,
                        address.neighborhood,
                        address.street,
                        address.buildingNumber,
                        address.apartmentNumber,
                        address.district,
                        address.city,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </span>
                  {isSelected && <Check size={18} className="shrink-0 text-pine-600" />}
                </button>
              );
            })
          )}
        </div>

        <footer className="flex flex-col gap-2.5 border-t border-line bg-mist/50 p-5 sm:flex-row">
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-line-strong bg-paper px-4 text-sm font-semibold text-ink-soft transition-colors hover:border-pine-400 hover:text-pine-700"
          >
            <Plus size={16} />
            Yeni adres ekle
          </button>
          <button
            type="button"
            disabled={!draft}
            onClick={() => draft && onSelect(draft)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] bg-pine-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-pine-800 disabled:opacity-50"
          >
            <Check size={16} />
            Bu adresi seç
          </button>
        </footer>
      </section>
    </div>
  );
}

export default function StorefrontLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { totalItems } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [addressPickerOpen, setAddressPickerOpen] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(null);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [addressError, setAddressError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    getUserAddresses()
      .then((addresses) => {
        if (!active) return;
        setSavedAddresses(addresses);
        const savedId = localStorage.getItem("pazora_selected_address_id");
        setSelectedAddress(
          addresses.find((item) => item.id === savedId) ??
            addresses.find((item) => item.isDefault) ??
            addresses[0] ??
            null,
        );
      })
      .catch(() => {
        /* Storefront continues without an address selection. */
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  function handleLogout() {
    setMobileMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/customer/businesses?search=${encodeURIComponent(query)}` : "/customer/businesses");
  }

  async function openAddressPicker() {
    setAddressPickerOpen(true);
    setAddressError("");
    setAddressesLoading(true);
    try {
      const addresses = await getUserAddresses();
      setSavedAddresses(addresses);
    } catch (error) {
      setAddressError(getApiErrorMessage(error, "Adresler yüklenemedi. Lütfen tekrar deneyin."));
    } finally {
      setAddressesLoading(false);
    }
  }

  function handleSelectAddress(address: UserAddress) {
    setSelectedAddress(address);
    localStorage.setItem("pazora_selected_address_id", address.id);
    setAddressPickerOpen(false);
  }

  return (
    <div className="flex min-h-screen flex-col bg-mist text-ink">
      {/* Main header */}
      <header className="sticky top-0 z-50 border-b border-line bg-paper/95 shadow-soft backdrop-blur-xl">
        <div className="mx-auto max-w-360 px-4 sm:px-6 lg:px-8">
          <div className="flex h-17 items-center gap-2.5">
            {/* Mobile menu */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Menüyü aç"
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-ink-soft transition-colors hover:bg-mist lg:hidden"
            >
              <Menu size={21} strokeWidth={1.9} />
            </button>

            {/* Logo */}
            <button
              type="button"
              onClick={() => navigate("/customer")}
              aria-label="Pazora ana sayfa"
              className="flex shrink-0 cursor-pointer items-center"
            >
              <PazoraLogo compact />
            </button>

            {/* Location */}
            <button
              type="button"
              onClick={() => void openAddressPicker()}
              className="hidden cursor-pointer items-center gap-2 rounded-[10px] px-3 py-2 text-left transition-colors hover:bg-mist md:flex"
            >
              <MapPin size={17} className="text-pine-600" />
              <span>
                <span className="block text-[10px] text-ink-muted">Teslimat adresi</span>
                <span className="flex items-center gap-1 text-xs font-semibold text-ink">
                  <span className="max-w-36 truncate">{selectedAddress?.title ?? "Adres seç"}</span>
                  <ChevronDown size={12} />
                </span>
              </span>
            </button>

            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="hidden min-w-0 flex-1 md:block" role="search">
              <div className="relative">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Ürün, mağaza veya kategori ara..."
                  aria-label="Ara"
                  className="h-11 w-full rounded-[12px] border border-line bg-mist/70 pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:bg-paper focus:ring-4 focus:ring-pine-500/10"
                />
              </div>
            </form>

            {/* Right actions */}
            <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
              {/* Mobile search */}
              <button
                type="button"
                onClick={() => navigate("/customer/businesses")}
                aria-label="Ara"
                className="flex h-10 w-10 items-center justify-center rounded-[10px] text-ink-soft transition-colors hover:bg-mist md:hidden"
              >
                <Search size={20} />
              </button>

              {/* Cart */}
              <button
                type="button"
                onClick={() => navigate("/customer/cart")}
                aria-label={`Sepetim, ${totalItems} ürün`}
                className="relative flex h-10 w-10 items-center justify-center rounded-[10px] text-ink-soft transition-colors hover:bg-mist"
              >
                <ShoppingCart size={20} strokeWidth={1.9} />
                {totalItems > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-pine-700 px-1 text-[9px] font-bold text-white ring-2 ring-paper">
                    {totalItems > 99 ? "99+" : totalItems}
                  </span>
                )}
              </button>

              <NotificationsMenu enabled />

              {/* Account */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((current) => !current)}
                  aria-label="Hesabım"
                  aria-expanded={accountMenuOpen}
                  className="hidden items-center gap-2 rounded-[10px] p-1.5 pr-2.5 transition-colors hover:bg-mist sm:flex"
                >
                  <span className="flex h-8.5 w-8.5 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
                    <UserRound size={17} />
                  </span>
                  <span className="hidden text-left lg:block">
                    <span className="block text-[10px] text-ink-muted">Hesabım</span>
                    <span className="flex items-center gap-1 text-xs font-semibold text-ink">
                      Menü
                      <ChevronDown size={12} />
                    </span>
                  </span>
                </button>

                {accountMenuOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Menüyü kapat"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setAccountMenuOpen(false)}
                      tabIndex={-1}
                    />
                    <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 rounded-2xl border border-line bg-paper p-1.5 shadow-pop">
                      {[
                        { to: "/customer/profile", icon: UserRound, label: "Profilim" },
                        { to: "/customer/orders", icon: Package, label: "Siparişlerim" },
                        { to: "/customer/subscriptions", icon: Repeat, label: "Aboneliklerim" },
                        { to: "/customer/health-profile", icon: Leaf, label: "Sağlık profilim" },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.to}
                            type="button"
                            onClick={() => {
                              setAccountMenuOpen(false);
                              navigate(item.to);
                            }}
                            className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-medium text-ink-soft transition-colors hover:bg-mist hover:text-ink"
                          >
                            <Icon size={16} />
                            {item.label}
                          </button>
                        );
                      })}
                      <div className="my-1 border-t border-line" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-medium text-danger transition-colors hover:bg-danger-soft"
                      >
                        <LogOut size={16} />
                        Çıkış yap
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Desktop navigation */}
          <nav aria-label="Ana menü" className="hidden h-11.5 items-center lg:flex">
            <div className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/customer"}
                    className={({ isActive }) =>
                      `flex h-9 items-center gap-2 rounded-[10px] px-3.5 text-[13px] font-semibold transition-colors ${
                        isActive
                          ? "bg-pine-50 text-pine-700"
                          : "text-ink-muted hover:bg-mist hover:text-ink"
                      }`
                    }
                  >
                    <Icon size={15} strokeWidth={1.9} />
                    {item.label}
                  </NavLink>
                );
              })}
            </div>
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="mx-auto w-full max-w-360 flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
        <Outlet />
      </main>

      <StorefrontFooter />

      {/* Address Picker */}
      <AddressPickerModal
        open={addressPickerOpen}
        onClose={() => setAddressPickerOpen(false)}
        savedAddresses={savedAddresses}
        loading={addressesLoading}
        error={addressError}
        selectedAddress={selectedAddress}
        onSelect={handleSelectAddress}
        onAddNew={() => {
          setAddressPickerOpen(false);
          navigate("/customer/address");
        }}
      />

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-80 lg:hidden">
          <button
            type="button"
            aria-label="Menüyü kapat"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 cursor-default bg-ink/45 backdrop-blur-[2px]"
          />

          <aside className="absolute inset-y-0 left-0 flex h-dvh w-73 max-w-[88vw] shrink-0 flex-col border-r border-line bg-paper text-ink shadow-pop">
            {/* Brand */}
            <div className="flex h-17 shrink-0 items-center justify-between border-b border-line px-5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/customer");
                }}
                aria-label="Pazora ana sayfa"
                className="inline-flex items-center"
              >
                <PazoraLogo compact />
              </button>

              <div className="flex items-center gap-2.5">
                <span className="rounded-full bg-pine-50 px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-pine-700">
                  MÜŞTERİ
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Menüyü kapat"
                  className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink-muted transition-colors hover:bg-mist hover:text-ink"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {/* Delivery address */}
            <div className="shrink-0 border-b border-line px-4 py-4">
              <button
                type="button"
                disabled={addressesLoading}
                onClick={() => {
                  setMobileMenuOpen(false);
                  void openAddressPicker();
                }}
                className="group w-full rounded-[12px] border border-line bg-mist/60 p-3.5 text-left transition-colors hover:border-pine-300 hover:bg-pine-50"
              >
                <span className="flex items-center gap-2 text-[11px] font-medium text-ink-muted">
                  <MapPin size={14} className="text-pine-600" />
                  Teslimat adresi
                </span>
                <span className="mt-2 flex items-center gap-2 text-[13px] font-semibold text-ink">
                  <span className="min-w-0 flex-1 truncate">
                    {selectedAddress?.title ?? "Adres seç"}
                  </span>
                  <ChevronDown size={14} className="text-ink-muted" />
                </span>
              </button>
            </div>

            {/* Navigation */}
            <nav
              aria-label="Mobil menü"
              className="scroll-slim min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6"
            >
              <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-pine-600">
                ALIŞVERİŞ
              </p>
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/customer"}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `group relative flex min-h-12 items-center gap-3 rounded-[12px] px-3 py-2.5 transition-colors ${
                          isActive
                            ? "bg-pine-50 text-pine-700"
                            : "text-ink-soft hover:bg-mist hover:text-ink"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            className={`absolute bottom-2.5 left-0 top-2.5 w-0.75 rounded-r-full transition-colors ${
                              isActive ? "bg-pine-700" : "bg-transparent"
                            }`}
                          />
                          <Icon size={19} strokeWidth={1.8} />
                          <span
                            className={`min-w-0 flex-1 truncate text-[13px] ${
                              isActive ? "font-bold" : "font-medium"
                            }`}
                          >
                            {item.label}
                          </span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>

              <div className="mt-8 border-t border-line pt-6">
                <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-pine-600">
                  HESABIM
                </p>
                <div className="space-y-1">
                  {[
                    { to: "/customer/profile", icon: UserRound, label: "Profilim" },
                    { to: "/customer/health-profile", icon: Leaf, label: "Sağlık profilim" },
                    { to: "/customer/nutrition-recipes", icon: Sparkles, label: "Beslenme ve tarifler" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-h-12 items-center gap-3 rounded-[12px] px-3 py-2.5 text-[13px] font-medium text-ink-soft transition-colors hover:bg-mist hover:text-ink"
                      >
                        <Icon size={19} strokeWidth={1.8} />
                        {item.label}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            </nav>

            {/* Footer */}
            <div className="shrink-0 border-t border-line p-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-[10px] px-3 py-3 text-[13px] font-medium text-danger transition-colors hover:bg-danger-soft"
              >
                <LogOut size={17} strokeWidth={1.8} />
                Çıkış yap
              </button>
              <div className="mt-4 flex items-center gap-3 px-3 pb-1">
                <span className="text-[11px] font-bold tracking-[0.08em] text-ink-muted">PAZORA</span>
                <span className="h-px flex-1 bg-line" />
                <span className="text-[10px] text-ink-faint">v2.0</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
