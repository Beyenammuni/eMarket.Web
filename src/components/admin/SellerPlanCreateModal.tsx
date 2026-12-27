import Modal from "../../shared/ui/Modal";
import Button from "../../shared/ui/Button";
import { Input } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";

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
    <Modal
      open
      onClose={onClose}
      title="Yeni Abonelik Planı"
      description="Yeni planı platform abonelik kataloğuna ekleyin."
      size="md"
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Vazgeç
          </Button>
          <Button type="button" onClick={onSave} disabled={saving || validationError !== null} loading={saving}>
            {saving ? "Oluşturuluyor..." : "Planı Oluştur"}
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <Input
            key={field.key}
            id={"new-seller-plan-" + field.key}
            label={field.label}
            type={field.type}
            min={field.min}
            step={field.step}
            required
            hint={field.hint}
            value={field.type === "number" && !Number.isFinite(form[field.key] as number) ? "" : form[field.key]}
            onChange={(event) => onChange(field.key, field.type === "number" ? (event.target.value === "" ? Number.NaN : Number(event.target.value)) : event.target.value)}
            containerClassName={field.key === "name" || field.key === "code" ? "sm:col-span-2" : ""}
          />
        ))}
      </div>

      {error && <Banner tone="danger">{error}</Banner>}
      {validationError && <Banner tone="warn">{validationError}</Banner>}
    </Modal>
  );
}
