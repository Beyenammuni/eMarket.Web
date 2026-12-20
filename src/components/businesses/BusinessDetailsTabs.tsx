import { CalendarDays, Package, Store, Users, ShoppingCart } from "lucide-react";

export type BusinessDetailsTab =
  | "overview"
  | "members"
  | "products"
  | "categories"
  | "orders"
  | "subscriptions";

type Props = {
  activeTab: BusinessDetailsTab;
  subscriptionsAvailable: boolean;
  onChange: (tab: BusinessDetailsTab) => void;
};

const tabs: { id: BusinessDetailsTab; label: string; icon: typeof Store }[] = [
  { id: "overview", label: "Genel Bakış", icon: Store },
  { id: "members", label: "Üyeler", icon: Users },
  { id: "products", label: "Ürünler", icon: Package },
  { id: "categories", label: "Kategoriler", icon: Store },
  { id: "orders", label: "Siparişler", icon: ShoppingCart },
  { id: "subscriptions", label: "Abonelikler", icon: CalendarDays },
];

export default function BusinessDetailsTabs({
  activeTab,
  subscriptionsAvailable,
  onChange,
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:rounded-3xl sm:p-2.5">
      <nav
        aria-label="Mağaza yönetim bölümleri"
        className="flex gap-1.5 overflow-x-auto"
      >
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? "page" : undefined}
              aria-pressed={active}
              onClick={() => onChange(id)}
              className={`group relative inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 sm:px-5 ${active ? "border-emerald-800 bg-gradient-to-r from-emerald-800 to-teal-700 text-white shadow-md shadow-emerald-950/15" : "border-transparent bg-transparent text-slate-500 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <Icon size={16} strokeWidth={active ? 2.4 : 2} />
              <span>{label}</span>
              {id === "subscriptions" && !subscriptionsAvailable && (
                <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide ${active ? "bg-white/15 text-white" : "bg-amber-50 text-amber-700"}`}>
                  PRO
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
