import { Eye, ShoppingBag } from "lucide-react";
import { formatDate } from "../../shared/lib/format";
import { getOrderStatusView, statusToneClass } from "../../shared/lib/status";

interface OrderItem {
  id?: string;
  productId: string;
  productName: string;
  name?: string;
  quantity: number;
  unitPrice: number;
  price?: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber?: string;
  customerName: string;
  customerUsername: string;
  customerEmail?: string;
  status: string;
  createdAt: string;
  totalAmount: number;
  total?: number;
  totalItems: number;
  currency?: string;
  items: OrderItem[];
}

interface OrdersListProps {
  orders: Order[];
  loading: boolean;
  onSelect: (order: Order) => void;
}

function formatPrice(amount: number, currency = "TRY") {
  return amount.toLocaleString("tr-TR", { style: "currency", currency });
}

function StatusBadge({ status }: { status: string }) {
  const view = getOrderStatusView(status);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusToneClass(view.tone)}`}>
      <view.icon size={12} aria-hidden="true" />
      {view.label}
    </span>
  );
}

function OrderIdentity({ order }: { order: Order }) {
  return (
    <div className="min-w-0">
      <p className="truncate font-semibold text-ink">
        #{order.orderNumber ?? order.id.slice(0, 8)}
      </p>
      <p className="mt-0.5 text-xs text-ink-faint">{order.totalItems} ürün kalemi</p>
    </div>
  );
}

export default function OrdersList({ orders, loading, onSelect }: OrdersListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 px-5 py-14 text-sm text-ink-muted">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-pine-600 border-r-transparent" /> Siparişler yükleniyor...
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center px-5 py-14 text-center">
        <ShoppingBag size={28} className="text-ink-faint" aria-hidden="true" />
        <p className="mt-3 font-medium text-ink-soft">Sipariş bulunamadı</p>
        <p className="mt-1 text-sm text-ink-muted">Arama veya filtre kriterlerinizi değiştirebilirsiniz.</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 p-3 md:hidden">
        {orders.map((order) => (
          <article key={order.id} className="rounded-[12px] border border-line bg-paper p-4">
            <div className="flex items-start justify-between gap-3">
              <OrderIdentity order={order} />
              <StatusBadge status={order.status} />
            </div>
            <div className="mt-3 border-t border-line pt-3">
              <p className="font-medium text-ink-soft">{order.customerName || "Müşteri"}</p>
              <p className="mt-0.5 text-xs text-ink-muted">@{order.customerUsername}</p>
              {order.customerEmail && <p className="mt-1 truncate text-xs text-ink-faint">{order.customerEmail}</p>}
            </div>
            <div className="mt-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs text-ink-muted">{formatDate(order.createdAt)}</p>
                <p className="mt-1 text-[17px] font-semibold tabular-nums text-ink">
                  {formatPrice(order.totalAmount ?? order.total ?? 0, order.currency ?? "TRY")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelect(order)}
                className="inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-line px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:border-pine-400 hover:text-pine-700"
              >
                <Eye size={15} aria-hidden="true" /> Detay
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-190 text-left text-sm">
          <thead className="bg-mist text-[11px] text-ink-muted">
            <tr>
              <th className="px-5 py-3 font-semibold">Sipariş</th>
              <th className="px-5 py-3 font-semibold">Müşteri</th>
              <th className="px-5 py-3 font-semibold">Tarih</th>
              <th className="px-5 py-3 font-semibold">Tutar</th>
              <th className="px-5 py-3 font-semibold">Durum</th>
              <th className="px-5 py-3 text-right font-semibold">Detay</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((order) => (
              <tr key={order.id} className="transition-colors hover:bg-mist/60">
                <td className="px-5 py-4"><OrderIdentity order={order} /></td>
                <td className="px-5 py-4">
                  <div className="font-medium text-ink">{order.customerName || "Müşteri"}</div>
                  <div className="text-xs text-ink-muted">@{order.customerUsername}</div>
                  {order.customerEmail && <p className="mt-1 text-xs text-ink-faint">{order.customerEmail}</p>}
                </td>
                <td className="px-5 py-4 text-ink-soft">{formatDate(order.createdAt)}</td>
                <td className="px-5 py-4 font-medium tabular-nums text-ink">
                  {formatPrice(order.totalAmount ?? order.total ?? 0, order.currency ?? "TRY")}
                </td>
                <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => onSelect(order)}
                    className="inline-flex min-h-9 items-center gap-2 rounded-[10px] border border-line px-3 py-2 text-sm text-ink-soft transition-colors hover:border-pine-400 hover:text-pine-700"
                  >
                    <Eye size={15} aria-hidden="true" /> Detay
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
