import { X } from "lucide-react";

export interface SellerPlanCreateFormValues {
  code: string;
  name: string;
  price: number;
  durationDays: number;
  currency: string;
}

interface SellerPlanCreateModalProps {
  form: SellerPlanCreateFormValues;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSave: () => void;
  onChange: (field: keyof SellerPlanCreateFormValues, value: string | number) => void;
}

export default function SellerPlanCreateModal({
  form,
  saving,
  error,
  onClose,
  onSave,
  onChange,
}: SellerPlanCreateModalProps) {
  const validationError = !form.code.trim()
    ? "Plan kodu zorunludur."
    : !/^[a-zA-Z0-9_-]+$/.test(form.code.trim())
      ? "Plan kodu yalnızca harf, rakam, tire ve alt çizgi içerebilir."
      : !form.name.trim()
        ? "Plan adı zorunludur."
        : !Number.isFinite(form.price) || form.price < 0
          ? "Fiyat geçerli ve negatif olmayan bir sayı olmalıdır."
          : !Number.isInteger(form.durationDays) || form.durationDays < 0
            ? "Abonelik süresi negatif olmayan tam gün olmalıdır."
            : !/^[A-Za-z]{3}$/.test(form.currency.trim())
              ? "Para birimi 3 harften oluşmalıdır (ör. TRY)."
              : null;

  const fields: { key: keyof SellerPlanCreateFormValues; label: string; type: "text" | "number"; min?: number; step?: string; hint?: string }[] = [
    { key: "code", label: "Plan Kodu", type: "text", hint: "Örn. STARTER veya PRO_YEARLY" },
    { key: "name", label: "Plan Adı", type: "text" },
    { key: "price", label: "Fiyat", type: "number", min: 0, step: "0.01" },
    { key: "durationDays", label: "Süre (Gün)", type: "number", min: 0, step: "1", hint: "0 = süresiz" },
    { key: "currency", label: "Para Birimi", type: "text", hint: "3 harfli ISO para birimi, ör. TRY" },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm" role="presentation">
      <div role="dialog" aria-modal="true" aria-labelledby="seller-plan-create-title" className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
          <div>
            <h2 id="seller-plan-create-title" className="text-lg font-semibold text-gray-950">Yeni Abonelik Planı</h2>
            <p className="mt-1 text-sm text-gray-500">Yeni planı platform abonelik kataloğuna ekleyin.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Pencereyi kapat" className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.key} className={field.key === "name" || field.key === "code" ? "sm:col-span-2" : ""}>
              <label htmlFor={"new-seller-plan-" + field.key} className="mb-2 block text-sm font-medium text-gray-700">{field.label}</label>
              <input
                id={"new-seller-plan-" + field.key}
                type={field.type}
                min={field.min}
                step={field.step}
                required
                value={field.type === "number" && !Number.isFinite(form[field.key] as number) ? "" : form[field.key]}
                onChange={(event) => onChange(field.key, field.type === "number" ? (event.target.value === "" ? Number.NaN : Number(event.target.value)) : event.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
              {field.hint && <p className="mt-1 text-xs text-gray-500">{field.hint}</p>}
            </div>
          ))}
        </div>

        {error && <p role="alert" className="mx-6 mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {validationError && <p role="alert" className="mx-6 mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">{validationError}</p>}

        <div className="flex flex-col-reverse gap-2 border-t border-gray-200 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end sm:gap-3">
          <button type="button" onClick={onClose} disabled={saving} className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50">Vazgeç</button>
          <button type="button" onClick={onSave} disabled={saving || validationError !== null} className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50">{saving ? "Oluşturuluyor..." : "Planı Oluştur"}</button>
        </div>
      </div>
    </div>
  );
}
