import { ArrowLeft, ChevronRight, ShoppingBag, ShieldCheck, Store, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import SmartBasketPanel from "../../components/cart/SmartBasketPanel";
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import Badge from "../../shared/ui/Badge";
import QuantityStepper from "../../shared/ui/QuantityStepper";
import { EmptyState } from "../../shared/ui/States";
import { formatMoney } from "../../shared/lib/format";

export default function CartPage() {
  const { items, totalItems, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();

  const navigate = useNavigate();

  /** Group items by business so the multi-store cart is visible. */
  const groupedByBusiness = useMemo(() => {
    const groups = new Map<string, typeof items>();
    items.forEach((item) => {
      const list = groups.get(item.businessId) ?? [];
      list.push(item);
      groups.set(item.businessId, list);
    });
    return Array.from(groups.entries());
  }, [items]);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag size={30} strokeWidth={1.6} />}
        title="Sepetiniz boş"
        description="Henüz sepetinize bir ürün eklemediniz. Mağazaları keşfederek alışverişe başlayabilirsiniz."
        action={
          <Button size="lg" icon={<ArrowLeft size={16} />} onClick={() => navigate("/customer/businesses")}>
            Mağazaları Keşfet
          </Button>
        }
        className="min-h-[60vh]"
      />
    );
  }

  return (
    <PageMotion className="space-y-6">
      {/* Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[13px] font-semibold text-pine-700">
            <ShoppingBag size={15} />
            <span>PAZORA</span>
            <span className="text-line-strong">/</span>
            <span className="font-medium text-ink-muted">Sepetim</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Alışveriş Sepetim
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Sepetinizdeki ürünleri kontrol edin ve siparişinizi tamamlayın.
          </p>
        </div>

        <Button
          variant="danger-ghost"
          icon={<Trash2 size={15} />}
          onClick={() => void clearCart()}
          className="self-start sm:self-center"
        >
          Sepeti Temizle
        </Button>
      </section>

      {/* Smart basket analysis */}
      <SmartBasketPanel />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Products grouped by business */}
        <section aria-label="Sepetteki ürünler" className="min-w-0 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-ink">Sepetinizdeki Ürünler</h2>
              <p className="mt-1 text-[13px] text-ink-muted tabular-nums">{totalItems} adet ürün</p>
            </div>
            <Badge tone="pine">{items.length} farklı ürün</Badge>
          </div>

          {groupedByBusiness.map(([businessId, businessItems]) => (
            <div key={businessId} className="overflow-hidden rounded-[16px] border border-line bg-paper shadow-soft">
              {/* Business header */}
              <div className="flex items-center justify-between gap-3 border-b border-line bg-mist/60 px-5 py-3.5">
                <span className="flex min-w-0 items-center gap-2.5 text-[13px] font-semibold text-ink">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
                    <Store size={15} />
                  </span>
                  <span className="truncate">
                    Mağaza · {businessItems[0]?.name ? "" : ""}
                    {businessId.slice(0, 8).toUpperCase()}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-medium text-ink-muted tabular-nums">
                  {businessItems.reduce((sum, item) => sum + item.quantity, 0)} adet
                </span>
              </div>

              <div className="divide-y divide-line">
                {businessItems.map((item) => (
                  <article key={item.cartItemId ?? `${item.productId}-${item.variantId ?? "default"}-${(item.selectedOptions ?? []).map((option) => option.optionId).sort().join("-")}`} className="p-4 transition-colors hover:bg-mist/40 sm:p-5">
                    <div className="flex gap-4 sm:gap-6">
                      {/* Image */}
                      <div className="h-22 w-22 shrink-0 overflow-hidden rounded-[12px] bg-mist-deep sm:h-28 sm:w-28">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center text-ink-faint">
                            <ShoppingBag size={26} strokeWidth={1.5} />
                          </span>
                        )}
                      </div>

                      {/* Details */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="line-clamp-2 text-sm font-bold leading-6 text-ink sm:text-[15px]">
                              {item.name}
                            </h3>
                            <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
                              Stokta {item.stockQuantity} adet
                            </p>
                            {item.selectedOptions && item.selectedOptions.length > 0 && (
                              <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                                {item.selectedOptions.map(option => (
                                  <li key={option.optionId}>
                                    {option.groupName}: {option.optionName}
                                    {option.additionalPrice > 0 ? ` (+${formatMoney(option.additionalPrice)})` : ""}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => item.cartItemId && void removeFromCart(item.cartItemId)}
                            title="Ürünü kaldır"
                            aria-label={`${item.name} ürününü sepetten kaldır`}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-ink-faint transition-colors hover:bg-danger-soft hover:text-danger"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                          <div>
                            <p className="text-[11px] text-ink-faint">Birim Fiyat</p>
                            <p className="mt-0.5 text-[15px] font-bold text-ink tabular-nums">
                              {formatMoney(item.price)}
                            </p>
                          </div>

                          <div className="flex items-end gap-5">
                            <div>
                              <p className="mb-1.5 text-[11px] text-ink-faint">Adet</p>
                              <QuantityStepper
                                value={item.quantity}
                                max={item.stockQuantity}
                                onChange={(quantity) =>
                                  item.cartItemId && void updateQuantity(item.cartItemId, quantity)
                                }
                                ariaLabel={`${item.name} adedi`}
                              />
                            </div>

                            <div className="min-w-24 text-right">
                              <p className="text-[11px] text-ink-faint">Toplam</p>
                              <p className="mt-0.5 text-[15px] font-extrabold text-ink tabular-nums">
                                {formatMoney(item.price * item.quantity)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}

          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={15} />}
            onClick={() => navigate("/customer/businesses")}
          >
            Alışverişe Devam Et
          </Button>

          {/* Trust note */}
          <div className="flex items-start gap-4 rounded-[14px] border border-pine-100 bg-pine-50/60 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-paper text-pine-700">
              <ShieldCheck size={20} />
            </span>
            <div>
              <h3 className="text-[13px] font-bold text-ink">Güvenli Alışveriş</h3>
              <p className="mt-1 text-xs leading-6 text-ink-muted">
                Ödeme işleminiz güvenli ödeme altyapısı üzerinden gerçekleştirilecektir.
              </p>
            </div>
          </div>
        </section>

        {/* Order summary */}
        <aside className="xl:sticky xl:top-24">
          <div className="overflow-hidden rounded-[16px] border border-line bg-paper shadow-soft">
            <div className="border-b border-line px-5 py-5">
              <h2 className="text-lg font-bold tracking-tight text-ink">Sipariş Özeti</h2>
              <p className="mt-1 text-xs text-ink-muted">Siparişinizin ödeme detayları</p>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-muted">Ürün Sayısı</span>
                <span className="font-semibold text-ink tabular-nums">{totalItems} adet</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-muted">Ara Toplam</span>
                <span className="font-semibold text-ink tabular-nums">{formatMoney(totalPrice)}</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-muted">Kargo</span>
                <span className="text-xs font-medium text-ink-faint">Checkout'ta hesaplanacak</span>
              </div>

              <div className="border-t border-line pt-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-ink">Genel Toplam</span>
                  <span className="text-2xl font-extrabold tracking-tight text-pine-700 tabular-nums">
                    {formatMoney(totalPrice)}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-5 text-ink-faint">
                  Kargo ücreti ödeme adımında hesaplanacaktır.
                </p>
              </div>

              <Button
                size="lg"
                block
                iconRight={<ChevronRight size={17} />}
                onClick={() => navigate("/customer/checkout")}
              >
                Ödemeye Geç
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-ink-faint">
                <ShieldCheck size={13} />
                Güvenli ödeme altyapısı
              </p>
            </div>
          </div>
        </aside>
      </div>
    </PageMotion>
  );
}
