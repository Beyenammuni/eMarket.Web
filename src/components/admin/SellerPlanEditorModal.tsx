import Modal from "../../shared/ui/Modal";
import Button from "../../shared/ui/Button";
import { Checkbox, Input } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";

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
    <Modal
      open
      onClose={onClose}
      title="Abonelik Planını Düzenle"
      description="Plan bilgilerini ve fiyatlandırmayı güncelleyin."
      size="md"
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Vazgeç
          </Button>
          <Button type="button" onClick={onSave} disabled={saving || validationError !== null} loading={saving}>
            {saving ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Input
          id="seller-plan-name"
          label="Plan Adı"
          type="text"
          value={form.name}
          onChange={(event) => onNameChange(event.target.value)}
        />

        <Input
          id="seller-plan-price"
          label="Fiyat (TRY)"
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={(event) => onPriceChange(Number(event.target.value))}
        />

        <Input
          id="seller-plan-duration"
          label="Abonelik Süresi (Gün)"
          type="number"
          min="0"
          value={form.durationDays}
          onChange={(event) => onDurationDaysChange(Number(event.target.value))}
          hint="Ücretsiz ve süresiz planlar için 0 kullanın."
        />

        <div className="rounded-[12px] border border-line p-4">
          <Checkbox
            checked={form.isActive}
            onChange={(event) => onActiveChange(event.target.checked)}
            label={
              <span>
                <span className="block text-sm font-medium text-ink">Plan Durumu</span>
                <span className="mt-1 block text-xs text-ink-muted">
                  Planın yeni abonelikler için kullanılabilirliğini belirler.
                </span>
              </span>
            }
          />
        </div>

        {validationError && <Banner tone="warn">{validationError}</Banner>}
      </div>
    </Modal>
  );
}
