import { CheckCircle2, FolderOpen, Pencil, Plus, Power } from "lucide-react";
import type { Category } from "../../api/categories.api";

interface BusinessCategoriesPanelProps {
  categories: Category[];
  onCreate: () => void;
  onEdit: (category: Category) => void;
  onDeactivate: (category: Category) => void;
  onActivate: (category: Category) => void;
}

export default function BusinessCategoriesPanel({
  categories,
  onCreate,
  onEdit,
  onDeactivate,
  onActivate,
}: BusinessCategoriesPanelProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50/70 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-100 text-teal-700 ring-1 ring-teal-100">
            <FolderOpen size={20} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">Kategoriler</h2>
            <p className="mt-1 text-sm text-slate-500">
              Ürünlerinizi düzenleyin ve mağaza kataloğunuzu yönetin.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
        >
          <Plus size={17} />
          Yeni kategori
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <FolderOpen size={25} />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-900">
            Henüz kategori oluşturulmamış
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
            Ürünlerinizi daha kolay buldurmak için ilk kategorinizi oluşturun.
          </p>
          <button
            type="button"
            onClick={onCreate}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Plus size={16} />
            İlk kategoriyi oluştur
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {categories.length} kategori
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>{categories.filter((category) => category.status === "Active").length} aktif</span>
              <span>{categories.filter((category) => category.status !== "Active").length} pasif</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Kategori</th>
                  <th className="px-6 py-3.5 font-semibold">Durum</th>
                  <th className="px-6 py-3.5 text-right font-semibold">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((category) => {
                  const isActive = category.status === "Active";
                  return (
                    <tr key={category.id} className="transition-colors hover:bg-teal-50/40">
                      <td className="px-6 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 ring-1 ring-slate-200/70">
                            <FolderOpen size={16} />
                          </span>
                          <span className="font-semibold text-slate-800">{category.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-slate-400"}`} />
                          {isActive ? "Aktif" : "Pasif"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onEdit(category)}
                            aria-label={`${category.name} kategorisini düzenle`}
                            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1"
                          >
                            <Pencil size={14} />
                            Düzenle
                          </button>
                          {isActive ? (
                            <button
                              type="button"
                              onClick={() => onDeactivate(category)}
                              aria-label={`${category.name} kategorisini devre dışı bırak`}
                              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-100 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-1"
                            >
                              <Power size={14} />
                              Devre dışı
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onActivate(category)}
                              aria-label={`${category.name} kategorisini aktifleştir`}
                              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:border-emerald-300 hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1"
                            >
                              <CheckCircle2 size={14} />
                              Aktifleştir
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
