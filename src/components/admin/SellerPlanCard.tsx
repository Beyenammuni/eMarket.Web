import { Pencil } from "lucide-react";
import type { SellerPlan } from "../../api/admin-dashboard.api";

interface SellerPlanCardProps {
  plan: SellerPlan;
  index: number;
  formatCurrency: (amount: number, currency: string) => string;
  onEdit: (plan: SellerPlan) => void;
}

export default function SellerPlanCard({
  plan,
  index,
  formatCurrency,
  onEdit,
}: SellerPlanCardProps) {
  const planCode = plan.code.toLowerCase();
  const isFree =
    plan.price === 0 ||
    planCode.includes("free") ||
    planCode.includes("ücretsiz");
  const isAnnual =
    planCode.includes("annual") ||
    planCode.includes("yearly") ||
    planCode.includes("year");
  const features = isFree
    ? ["Ürün ve stok yönetimi", "Sipariş yönetimi", "Temel mağaza araçları"]
    : [
        "Gelişmiş satış analizleri",
        "Detaylı ve dışa aktarılabilir raporlar",
        "Gelişmiş stok analizleri",
      ];

  return (
    <article
      className={`flex flex-col rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-950/5 ${
        index === 1
          ? "border-green-600 bg-green-50/40"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-gray-950">{plan.name}</h3>
          <p className="mt-1 text-xs leading-5 text-gray-500">
            {isFree
              ? "Standart mağaza yönetimi"
              : isAnnual
                ? "Uzun vadeli kullanım için"
                : "Mağaza yönetimi için gelişmiş özellikler"}
          </p>
        </div>
        {isAnnual && (
          <span className="shrink-0 rounded-lg bg-green-700 px-2 py-1 text-[10px] font-semibold text-white">
            YILLIK
          </span>
        )}
      </div>

      <div className="mt-5">
        <p className="text-lg font-semibold text-green-800">
          {isFree ? "Ücretsiz" : formatCurrency(plan.price, plan.currency)}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {plan.durationDays === 0 ? "Süresiz" : `${plan.durationDays} gün`}
        </p>
      </div>

      <div className="my-5 border-t border-gray-200" />
      <ul className="flex-1 space-y-3">
        {features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-2 text-sm leading-5 text-gray-600"
          >
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-green-600" />
            {feature}
          </li>
        ))}
      </ul>

      <div className="mt-6 space-y-3">
        <div
          className={`rounded-lg border px-3 py-2 text-center text-xs font-medium ${
            plan.isActive
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-gray-200 bg-gray-50 text-gray-500"
          }`}
        >
          {plan.isActive ? "Aktif Plan" : "Pasif Plan"}
        </div>
        <button
          type="button"
          onClick={() => onEdit(plan)}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-green-700 hover:bg-green-50 hover:text-green-800"
        >
          <Pencil size={16} />
          Düzenle
        </button>
      </div>
    </article>
  );
}
