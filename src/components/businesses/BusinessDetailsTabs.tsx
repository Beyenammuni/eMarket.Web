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
    <div className="overflow-hidden rounded-2xl border border-[#E4E9EF] bg-white shadow-sm">
      <nav aria-label="Mağaza yönetim bölümleri" className="flex gap-1 overflow-x-auto p-2">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onChange(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 ${active ? "border-[#B9DCD5] bg-[#E6F4F1] text-[#115E59]" : "border-transparent text-[#718096] hover:bg-[#F4F6F8] hover:text-[#17212B]"}`}
            >
              <Icon size={16} />
              {label}
              {id === "subscriptions" && !subscriptionsAvailable && (
                <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-700">PRO</span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
