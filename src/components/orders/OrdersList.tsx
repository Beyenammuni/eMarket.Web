import { Eye, Package, ShoppingBag } from "lucide-react";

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

function getStatusLabel(status: string) {
  const normalized = status.toLowerCase();
  if (normalized.includes("pending")) return "Bekliyor";
  if (normalized.includes("confirm")) return "Onaylandı";
  if (normalized.includes("process")) return "Hazırlanıyor";
  if (normalized.includes("ship")) return "Kargoda";
  if (normalized.includes("deliver")) return "Teslim edildi";
  if (normalized.includes("complete")) return "Tamamlandı";
  if (normalized.includes("cancel")) return "İptal edildi";
  if (normalized.includes("refund")) return "İade edildi";
  return status;
}

function getStatusStyle(status: string) {
  const normalized = status.toLowerCase();
  if (normalized.includes("cancel") || normalized.includes("refund")) return "border-red-200 bg-red-50 text-red-700";
  if (normalized.includes("deliver") || normalized.includes("complete")) return "border-[#B9DCD5] bg-[#E6F4F1] text-[#115E59]";
  if (normalized.includes("ship") || normalized.includes("process")) return "border-blue-200 bg-blue-50 text-blue-700";
  if (normalized.includes("pending")) return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-gray-200 bg-gray-50 text-gray-700";
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyle(status)}`}>
      {getStatusLabel(status)}
    </span>
  );
}

function OrderIdentity({ order }: { order: Order }) {
  return (
    <div className="min-w-0">
      <p className="truncate font-semibold text-gray-900">
        #{order.orderNumber ?? order.id.slice(0, 8)}
      </p>
      <p className="mt-1 text-xs text-gray-400">{order.totalItems} ürün kalemi</p>
    </div>
  );
}

export default function OrdersList({ orders, loading, onSelect }: OrdersListProps) {
  if (loading) {
    return <div className="flex items-center justify-center gap-2 px-5 py-14 text-sm text-gray-500"><span className="h-4 w-4 animate-spin rounded-full border-2 border-[#115E59] border-r-transparent" /> Siparişler yükleniyor...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center px-5 py-14 text-center">
        <ShoppingBag size={30} className="text-gray-300" />
        <p className="mt-3 font-medium text-gray-700">Sipariş bulunamadı</p>
        <p className="mt-1 text-sm text-gray-500">Arama veya filtre kriterlerinizi değiştirebilirsiniz.</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3 p-3 md:hidden">
        {orders.map((order) => (
          <article key={order.id} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <OrderIdentity order={order} />
              <StatusBadge status={order.status} />
            </div>
            <div className="mt-3 border-t border-gray-100 pt-3">
              <p className="font-medium text-gray-800">{order.customerName || "Müşteri"}</p>
              <p className="mt-0.5 text-xs text-gray-500">@{order.customerUsername}</p>
              {order.customerEmail && <p className="mt-1 truncate text-xs text-gray-400">{order.customerEmail}</p>}
            </div>
            <div className="mt-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString("tr-TR")}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900">{formatPrice(order.totalAmount ?? order.total ?? 0, order.currency ?? "TRY")}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelect(order)}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-[#115E59] hover:text-[#115E59]"
              >
                <Eye size={15} /> Detay
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-190 text-left text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500">
            <tr>
              <th className="px-5 py-3 font-medium">Sipariş</th>
              <th className="px-5 py-3 font-medium">Müşteri</th>
              <th className="px-5 py-3 font-medium">Tarih</th>
              <th className="px-5 py-3 font-medium">Tutar</th>
              <th className="px-5 py-3 font-medium">Durum</th>
              <th className="px-5 py-3 text-right font-medium">Detay</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((order) => (
              <tr key={order.id} className="transition hover:bg-gray-50">
                <td className="px-5 py-4"><OrderIdentity order={order} /></td>
                <td className="px-5 py-4">
                  <div className="font-medium text-gray-900">{order.customerName || "Müşteri"}</div>
                  <div className="text-xs text-gray-500">@{order.customerUsername}</div>
                  {order.customerEmail && <p className="mt-1 text-xs text-gray-400">{order.customerEmail}</p>}
                </td>
                <td className="px-5 py-4 text-gray-600">{new Date(order.createdAt).toLocaleDateString("tr-TR")}</td>
                <td className="px-5 py-4 font-medium tabular-nums text-gray-900">{formatPrice(order.totalAmount ?? order.total ?? 0, order.currency ?? "TRY")}</td>
                <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => onSelect(order)}
                    className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 transition hover:border-[#115E59] hover:text-[#115E59]"
                  >
                    <Eye size={15} /> Detay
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
