import { Plus } from "lucide-react";
import type { ProductOptionGroup } from "../../api/products.api";
import Button from "../../shared/ui/Button";
import { Checkbox, Input } from "../../shared/ui/Input";
import { formatMoney } from "../../shared/lib/format";

interface OptionGroupFormValues {
  name: string;
  isRequired: boolean;
  minSelections: string;
  maxSelections: string;
  displayOrder: string;
}

interface OptionFormValues {
  name: string;
  additionalPrice: string;
  displayOrder: string;
}

interface ProductOptionsManagerProps {
  groups: ProductOptionGroup[];
  groupForm: OptionGroupFormValues;
  showGroupForm: boolean;
  groupSaving: boolean;
  groupError: string;
  onGroupTextChange: (field: "name" | "minSelections" | "maxSelections", value: string) => void;
  onGroupRequiredChange: (value: boolean) => void;
  onToggleGroupForm: () => void;
  onCancelGroupForm: () => void;
  onAddGroup: () => void;
  activeGroupId: string | null;
  optionForm: OptionFormValues;
  optionSaving: boolean;
  optionError: string;
  onToggleOptionForm: (groupId: string) => void;
  onOptionFormChange: (field: keyof OptionFormValues, value: string) => void;
  onAddOption: (groupId: string) => void;
}

export default function ProductOptionsManager({
  groups,
  groupForm,
  showGroupForm,
  groupSaving,
  groupError,
  onGroupTextChange,
  onGroupRequiredChange,
  onToggleGroupForm,
  onCancelGroupForm,
  onAddGroup,
  activeGroupId,
  optionForm,
  optionSaving,
  optionError,
  onToggleOptionForm,
  onOptionFormChange,
  onAddOption,
}: ProductOptionsManagerProps) {
  return (
    <section className="mt-8 border-t border-line pt-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-[15px] font-bold tracking-tight text-ink">Ürün Seçenekleri</h3>
          <p className="mt-1 text-[13px] text-ink-muted">Beden, renk ve ürün seçeneklerini yönetin.</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          icon={<Plus size={15} />}
          onClick={onToggleGroupForm}
        >
          Yeni Seçenek Grubu
        </Button>
      </div>

      {showGroupForm && (
        <div className="mt-5 rounded-[12px] border border-line bg-mist/50 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Grup Adı"
              value={groupForm.name}
              onChange={(event) => onGroupTextChange("name", event.target.value)}
              placeholder="Örn. Beden, Renk, Ekstralar"
              containerClassName="sm:col-span-2"
            />
            <Input
              label="Minimum Seçim"
              type="number"
              min="0"
              value={groupForm.minSelections}
              onChange={(event) => onGroupTextChange("minSelections", event.target.value)}
            />
            <Input
              label="Maksimum Seçim"
              type="number"
              min="1"
              value={groupForm.maxSelections}
              onChange={(event) => onGroupTextChange("maxSelections", event.target.value)}
            />
            <Checkbox
              checked={groupForm.isRequired}
              onChange={(event) => onGroupRequiredChange(event.target.checked)}
              label="Bu grup zorunlu olarak seçilmeli"
              containerClassName="sm:col-span-2"
            />
          </div>

          {groupError && (
            <p role="alert" className="mt-3 text-sm font-medium text-danger">{groupError}</p>
          )}

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onCancelGroupForm} disabled={groupSaving}>
              Vazgeç
            </Button>
            <Button type="button" loading={groupSaving} onClick={onAddGroup}>
              {groupSaving ? "Kaydediliyor..." : "Grubu Kaydet"}
            </Button>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-3">
        {groups.map((group) => (
          <article key={group.id} className="rounded-[12px] border border-line bg-paper p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-semibold text-ink">{group.name}</h4>
                <p className="mt-1 text-xs text-ink-muted">
                  {group.isRequired ? "Zorunlu" : "İsteğe bağlı"} · En az {group.minSelections}, en fazla {group.maxSelections} seçim
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-ink-muted">{group.options?.length ?? 0} seçenek</span>
                <button
                  type="button"
                  onClick={() => onToggleOptionForm(group.id)}
                  className="text-sm font-semibold text-pine-700 hover:underline"
                >
                  {activeGroupId === group.id ? "Kapat" : "+ Seçenek Ekle"}
                </button>
              </div>
            </div>

            {activeGroupId === group.id && (
              <div className="mt-5 border-t border-line pt-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Input
                    aria-label="Seçenek adı"
                    value={optionForm.name}
                    onChange={(event) => onOptionFormChange("name", event.target.value)}
                    placeholder="Seçenek adı"
                  />
                  <Input
                    aria-label="Ek fiyat"
                    type="number"
                    min="0"
                    step="0.01"
                    value={optionForm.additionalPrice}
                    onChange={(event) => onOptionFormChange("additionalPrice", event.target.value)}
                    placeholder="Ek fiyat (₺)"
                  />
                  <Input
                    aria-label="Sıralama"
                    type="number"
                    min="0"
                    step="1"
                    value={optionForm.displayOrder}
                    onChange={(event) => onOptionFormChange("displayOrder", event.target.value)}
                    placeholder="Sıralama"
                  />
                </div>

                {optionError && (
                  <p role="alert" className="mt-2 text-sm font-medium text-danger">{optionError}</p>
                )}

                <div className="mt-3 flex justify-end">
                  <Button type="button" size="sm" loading={optionSaving} onClick={() => onAddOption(group.id)}>
                    {optionSaving ? "Kaydediliyor..." : "Seçeneği Kaydet"}
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {(group.options ?? []).map((option) => (
                <span
                  key={option.id}
                  className="inline-flex items-center gap-2 rounded-[10px] border border-line bg-mist px-3 py-2 text-sm text-ink"
                >
                  {option.name}
                  {option.additionalPrice > 0 && (
                    <span className="font-semibold text-pine-700">
                      +{formatMoney(option.additionalPrice)}
                    </span>
                  )}
                  {!option.isActive && <span className="text-xs text-danger">Pasif</span>}
                </span>
              ))}
            </div>
          </article>
        ))}

        {groups.length === 0 && (
          <p className="rounded-[12px] border border-dashed border-line py-6 text-center text-sm text-ink-muted">
            Henüz seçenek grubu eklenmedi.
          </p>
        )}
      </div>
    </section>
  );
}
