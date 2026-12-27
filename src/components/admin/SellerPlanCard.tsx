import { Pencil } from "lucide-react";
import type { SellerPlan } from "../../api/admin-dashboard.api";
import Button from "../../shared/ui/Button";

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
      className={`flex min-w-0 flex-col rounded-2xl border p-5 shadow-soft transition-shadow hover:shadow-raised ${
        index === 1
          ? "border-pine-500 bg-pine-50/40"
          : "border-line bg-paper"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words font-semibold text-ink">{plan.name}</h3>
          <p className="mt-1 break-all text-xs text-ink-muted">Kod: {plan.code}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
            isFree
              ? "bg-mist-deep text-ink-muted"
              : "bg-pine-50 text-pine-700"
          }`}
        >
          {isFree ? "ÜCRETSİZ" : "ÜCRETLİ"}
        </span>
      </div>

      <div className="mt-6">
        <p className="break-words text-xl font-bold tracking-tight text-ink">
          {isFree ? "Ücretsiz" : formatCurrency(plan.price, plan.currency)}
        </p>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 rounded-[12px] border border-line bg-mist p-3">
        <div className="min-w-0">
          <dt className="text-xs text-ink-muted">Para birimi</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">{plan.currency}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-ink-muted">Süre</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">
            {plan.durationDays === 0 ? "Süresiz" : `${plan.durationDays} gün`}
          </dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-col gap-3 pt-5">
        <div
          className={`rounded-[10px] border px-3 py-2 text-center text-xs font-medium ${
            plan.isActive
              ? "border-ok/25 bg-ok-soft text-ok"
              : "border-line bg-mist text-ink-muted"
          }`}
        >
          {plan.isActive ? "Aktif Plan" : "Pasif Plan"}
        </div>
        <Button variant="secondary" icon={<Pencil size={16} />} onClick={() => onEdit(plan)} block>
          Düzenle
        </Button>
      </div>
    </article>
  );
}
