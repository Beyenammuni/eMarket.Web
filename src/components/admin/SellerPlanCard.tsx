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
  const isFree = plan.price === 0;

  return (
    <article
      className={`flex min-w-0 flex-col rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-950/5 ${
        index === 1
          ? "border-green-600 bg-green-50/40"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words font-semibold text-gray-950">{plan.name}</h3>
          <p className="mt-1 break-all text-xs text-gray-500">
            Kod: {plan.code}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-semibold ${
            isFree
              ? "bg-slate-100 text-slate-700"
              : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {isFree ? "ÜCRETSİZ" : "ÜCRETLİ"}
        </span>
      </div>

      <div className="mt-6">
        <p className="break-words text-xl font-semibold tracking-tight text-gray-950">
          {isFree ? "Ücretsiz" : formatCurrency(plan.price, plan.currency)}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {plan.durationDays === 0
            ? "Süresiz"
            : `${plan.durationDays} gün`}
        </p>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
        <div className="min-w-0">
          <dt className="text-xs text-gray-500">Para birimi</dt>
          <dd className="mt-1 text-sm font-semibold text-gray-800">{plan.currency}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-gray-500">Süre</dt>
          <dd className="mt-1 text-sm font-semibold text-gray-800">
            {plan.durationDays === 0 ? "Süresiz" : `${plan.durationDays} gün`}
          </dd>
        </div>
      </dl>

      <div className="mt-auto space-y-3 pt-5">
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
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-green-700 hover:bg-green-50 hover:text-green-800"
        >
          <Pencil size={16} />
          Düzenle
        </button>
      </div>
    </article>
  );
}
