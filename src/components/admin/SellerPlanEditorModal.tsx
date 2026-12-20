import { X } from "lucide-react";

export interface SellerPlanFormValues {
  name: string;
  price: number;
  durationDays: number;
  isActive: boolean;
}

interface SellerPlanEditorModalProps {
  form: SellerPlanFormValues;
  saving: boolean;
  onClose: () => void;
  onSave: () => void;
  onNameChange: (value: string) => void;
  onPriceChange: (value: number) => void;
  onDurationDaysChange: (value: number) => void;
  onActiveChange: (value: boolean) => void;
}

export default function SellerPlanEditorModal({
  form,
  saving,
  onClose,
  onSave,
  onNameChange,
  onPriceChange,
  onDurationDaysChange,
  onActiveChange,
}: SellerPlanEditorModalProps) {
  const validationError = !form.name.trim()
    ? "Plan adı boş bırakılamaz."
    : !Number.isFinite(form.price) || form.price < 0
      ? "Fiyat geçerli ve negatif olmayan bir sayı olmalıdır."
      : !Number.isInteger(form.durationDays) || form.durationDays < 0
        ? "Abonelik süresi negatif olmayan tam gün olmalıdır."
        : null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="seller-plan-editor-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
          <div>
            <h2 id="seller-plan-editor-title" className="text-lg font-semibold text-gray-950">
              Abonelik Planını Düzenle
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Plan bilgilerini ve fiyatlandırmayı güncelleyin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div>
            <label htmlFor="seller-plan-name" className="mb-2 block text-sm font-medium text-gray-700">
              Plan Adı
            </label>
            <input
              id="seller-plan-name"
              type="text"
              value={form.name}
              onChange={(event) => onNameChange(event.target.value)}
              className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div>
            <label htmlFor="seller-plan-price" className="mb-2 block text-sm font-medium text-gray-700">
              Fiyat (TRY)
            </label>
            <input
              id="seller-plan-price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(event) => onPriceChange(Number(event.target.value))}
              className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div>
            <label htmlFor="seller-plan-duration" className="mb-2 block text-sm font-medium text-gray-700">
              Abonelik Süresi (Gün)
            </label>
            <input
              id="seller-plan-duration"
              type="number"
              min="0"
              value={form.durationDays}
              onChange={(event) => onDurationDaysChange(Number(event.target.value))}
              className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
            <p className="mt-1 text-xs text-gray-500">
              Ücretsiz ve süresiz planlar için 0 kullanın.
            </p>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 p-4">
            <div>
              <p className="text-sm font-medium text-gray-900">Plan Durumu</p>
              <p className="mt-1 text-xs text-gray-500">
                Planın yeni abonelikler için kullanılabilirliğini belirler.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => onActiveChange(event.target.checked)}
              className="h-5 w-5 accent-green-700"
            />
          </label>
        </div>

        {validationError && (
          <p role="alert" className="mx-6 mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            {validationError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-gray-200 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            Vazgeç
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving || validationError !== null}
            className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
          </button>
        </div>
      </div>
    </div>
  );
}
