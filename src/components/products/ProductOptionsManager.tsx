import type { ProductOptionGroup } from "../../api/products.api";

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
    <section className="mt-8 border-t border-[#E5EEE8] pt-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-semibold text-[#173C2B]">Ürün Seçenekleri</h3>
          <p className="mt-1 text-sm text-[#82958A]">Beden, renk ve ürün seçeneklerini yönetin.</p>
        </div>
        <button
          type="button"
          onClick={onToggleGroupForm}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#176B45] px-4 py-2 text-sm font-semibold text-[#176B45] transition hover:bg-[#EAF4ED]"
        >
          + Yeni Seçenek Grubu
        </button>
      </div>

      {showGroupForm && (
        <div className="mt-5 rounded-xl border border-[#E5EEE8] bg-[#F8FBF9] p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="option-group-name" className="mb-2 block text-sm font-medium text-[#173C2B]">
                Grup Adı
              </label>
              <input
                id="option-group-name"
                value={groupForm.name}
                onChange={(event) => onGroupTextChange("name", event.target.value)}
                placeholder="Örn. Beden, Renk, Ekstralar"
                className="h-11 w-full rounded-lg border border-[#DCE8DF] bg-white px-3 text-sm outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
              />
            </div>

            <div>
              <label htmlFor="option-group-min" className="mb-2 block text-sm font-medium text-[#173C2B]">
                Minimum Seçim
              </label>
              <input
                id="option-group-min"
                type="number"
                min="0"
                value={groupForm.minSelections}
                onChange={(event) => onGroupTextChange("minSelections", event.target.value)}
                className="h-11 w-full rounded-lg border border-[#DCE8DF] bg-white px-3 text-sm outline-none transition focus:border-[#176B45]"
              />
            </div>

            <div>
              <label htmlFor="option-group-max" className="mb-2 block text-sm font-medium text-[#173C2B]">
                Maksimum Seçim
              </label>
              <input
                id="option-group-max"
                type="number"
                min="1"
                value={groupForm.maxSelections}
                onChange={(event) => onGroupTextChange("maxSelections", event.target.value)}
                className="h-11 w-full rounded-lg border border-[#DCE8DF] bg-white px-3 text-sm outline-none transition focus:border-[#176B45]"
              />
            </div>

            <label className="flex items-center gap-3 text-sm text-[#173C2B] sm:col-span-2">
              <input
                type="checkbox"
                checked={groupForm.isRequired}
                onChange={(event) => onGroupRequiredChange(event.target.checked)}
                className="h-4 w-4 accent-[#176B45]"
              />
              Bu grup zorunlu olarak seçilmeli
            </label>
          </div>

          {groupError && <p role="alert" className="mt-3 text-sm text-red-600">{groupError}</p>}

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancelGroupForm}
              disabled={groupSaving}
              className="min-h-10 rounded-lg border border-[#DCE8DF] bg-white px-4 text-sm text-[#547264] transition hover:bg-gray-50 disabled:opacity-50"
            >
              Vazgeç
            </button>
            <button
              type="button"
              disabled={groupSaving}
              onClick={onAddGroup}
              className="min-h-10 rounded-lg bg-[#176B45] px-5 text-sm font-semibold text-white transition hover:bg-[#125536] disabled:opacity-60"
            >
              {groupSaving ? "Kaydediliyor..." : "Grubu Kaydet"}
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 space-y-3">
        {groups.map((group) => (
          <article key={group.id} className="rounded-xl border border-[#E5EEE8] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-semibold text-[#173C2B]">{group.name}</h4>
                <p className="mt-1 text-xs text-[#82958A]">
                  {group.isRequired ? "Zorunlu" : "İsteğe bağlı"} · En az {group.minSelections}, en fazla {group.maxSelections} seçim
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#82958A]">{group.options?.length ?? 0} seçenek</span>
                <button
                  type="button"
                  onClick={() => onToggleOptionForm(group.id)}
                  className="text-sm font-semibold text-[#176B45] hover:underline"
                >
                  {activeGroupId === group.id ? "Kapat" : "+ Seçenek Ekle"}
                </button>
              </div>
            </div>

            {activeGroupId === group.id && (
              <div className="mt-5 border-t border-[#E5EEE8] pt-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    aria-label="Seçenek adı"
                    value={optionForm.name}
                    onChange={(event) => onOptionFormChange("name", event.target.value)}
                    placeholder="Seçenek adı"
                    className="h-10 min-w-0 rounded-lg border border-[#DCE8DF] px-3 text-sm outline-none focus:border-[#176B45]"
                  />
                  <input
                    aria-label="Ek fiyat"
                    type="number"
                    min="0"
                    step="0.01"
                    value={optionForm.additionalPrice}
                    onChange={(event) => onOptionFormChange("additionalPrice", event.target.value)}
                    placeholder="Ek fiyat (₺)"
                    className="h-10 min-w-0 rounded-lg border border-[#DCE8DF] px-3 text-sm outline-none focus:border-[#176B45]"
                  />
                  <input
                    aria-label="Sıralama"
                    type="number"
                    min="0"
                    step="1"
                    value={optionForm.displayOrder}
                    onChange={(event) => onOptionFormChange("displayOrder", event.target.value)}
                    placeholder="Sıralama"
                    className="h-10 min-w-0 rounded-lg border border-[#DCE8DF] px-3 text-sm outline-none focus:border-[#176B45]"
                  />
                </div>

                {optionError && <p role="alert" className="mt-2 text-sm text-red-600">{optionError}</p>}

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    disabled={optionSaving}
                    onClick={() => onAddOption(group.id)}
                    className="min-h-10 rounded-lg bg-[#176B45] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#123D2B] disabled:opacity-60"
                  >
                    {optionSaving ? "Kaydediliyor..." : "Seçeneği Kaydet"}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {(group.options ?? []).map((option) => (
                <span
                  key={option.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E5EEE8] bg-[#F7FAF8] px-3 py-2 text-sm text-[#173C2B]"
                >
                  {option.name}
                  {option.additionalPrice > 0 && (
                    <span className="font-semibold text-[#176B45]">
                      +{option.additionalPrice.toLocaleString("tr-TR")} ₺
                    </span>
                  )}
                  {!option.isActive && <span className="text-xs text-red-500">Pasif</span>}
                </span>
              ))}
            </div>
          </article>
        ))}

        {groups.length === 0 && (
          <p className="rounded-xl border border-dashed border-[#DCE8DF] py-6 text-center text-sm text-[#82958A]">
            Henüz seçenek grubu eklenmedi.
          </p>
        )}
      </div>
    </section>
  );
}
