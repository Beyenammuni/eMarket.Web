import { ClipboardList, Package, ShoppingBag } from "lucide-react";
import type { Order } from "../../api/orders.api";

interface BusinessOrdersPanelProps {
  orders: Order[];
  loading: boolean;
  error: string;
  getStatusStyle: (status: string) => string;
  getStatusLabel: (status: string) => string;
  onOpenOrder: (orderId: string) => void;
}

export default function BusinessOrdersPanel({
  orders,
  loading,
  error,
  getStatusStyle,
  getStatusLabel,
  onOpenOrder,
}: BusinessOrdersPanelProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50/70 px-4 py-5 sm:px-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-100 text-teal-700 ring-1 ring-teal-100">
          <ClipboardList size={20} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">Siparişler</h2>
          <p className="mt-1 text-sm text-slate-500">
            Mağazanızın siparişlerini takip edin ve yönetin.
          </p>
        </div>
        {!loading && !error && orders.length > 0 && (
          <span className="ml-auto rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">
            {orders.length} sipariş
          </span>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-3 px-6 py-14 text-sm text-slate-500">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
          Siparişler yükleniyor...
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="m-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:m-6">
          {error}
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <ShoppingBag size={25} />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-900">
            Henüz sipariş bulunmuyor
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
            Mağazanıza gelen siparişler burada listelenecek.
          </p>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold sm:px-6">Sipariş</th>
                <th className="px-5 py-3.5 font-semibold">Durum</th>
                <th className="px-5 py-3.5 font-semibold">Tarih</th>
                <th className="px-5 py-3.5 font-semibold">Ürün</th>
                <th className="px-5 py-3.5 text-right font-semibold">Toplam / İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-teal-50/40">
                  <td className="px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 ring-1 ring-slate-200/70">
                        <Package size={16} />
                      </span>
                      <span className="font-semibold text-slate-800">
                        #{order.id.slice(0, 8)}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                    {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {order.totalItems}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <span className="font-semibold tabular-nums text-slate-900">
                        ₺{order.totalAmount.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenOrder(order.id)}
                        className="inline-flex min-h-9 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
                      >
                        Detaylar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
