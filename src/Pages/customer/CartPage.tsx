import {
  ArrowLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import SmartBasketPanel from "../../components/cart/SmartBasketPanel";

export default function CartPage() {
  const {
    items,
    totalItems,
    totalPrice,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const navigate = useNavigate();

  const formatPrice = (price: number) =>
    price.toLocaleString("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  if (items.length === 0) {
    return (
      <div className="min-h-[65vh]">
        <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:py-24">
          <div className="flex h-24 w-24 items-center justify-center rounded-[28px] bg-green-50 text-green-600">
            <ShoppingBag size={42} strokeWidth={1.8} />
          </div>

          <h1 className="mt-7 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Sepetiniz boş
          </h1>

          <p className="mt-3 max-w-md text-sm leading-6 text-gray-500 sm:text-base">
            Henüz sepetinize bir ürün eklemediniz.
            Mağazaları keşfederek alışverişe başlayabilirsiniz.
          </p>

          <button
            type="button"
            onClick={() => navigate("/customer/businesses")}
            className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-green-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-700"
          >
            <ArrowLeft size={17} />
            Mağazaları Keşfet
          </button>
        </div>
      </div>
    );
  }

  
if (items.length === 0) {
  return (
    <div className="min-h-[65vh] bg-gray-50/50">
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-5 py-20 text-center">
        <div className="flex h-24 w-24 items-center justify-center border border-emerald-100 bg-emerald-50 text-emerald-700">
          <ShoppingBag size={38} strokeWidth={1.5} />
        </div>

        <span className="mt-7 text-xs font-bold tracking-[0.2em] text-emerald-700">
          PAZORA
        </span>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Sepetiniz henüz boş
        </h1>

        <p className="mt-3 max-w-md text-sm leading-7 text-gray-500">
          Alışverişe başlamak için mağazalarımızı keşfedin.
          İhtiyacınız olan ürünleri sepetinize ekleyerek
          siparişinizi kolayca oluşturabilirsiniz.
        </p>

        <button
          type="button"
          onClick={() => navigate("/customer/businesses")}
          className="mt-8 inline-flex h-12 items-center gap-3 bg-[#176B4D] px-7 text-sm font-bold text-white transition hover:bg-[#12563E]"
        >
          <ArrowLeft size={17} />
          Mağazaları Keşfet
        </button>
      </div>
    </div>
  );
}

return (
  <div className="pazora-cart-page space-y-7">
    {/* Header */}
    <section className="border-b border-gray-100 bg-white px-5 py-7 sm:px-8 sm:py-9">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-700">
            <ShoppingBag size={17} />
            <span>PAZORA</span>
            <span className="text-gray-300">/</span>
            <span className="text-gray-500">Sepetim</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Alışveriş Sepetim
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Sepetinizdeki ürünleri kontrol edin ve siparişinizi tamamlayın.
          </p>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="inline-flex min-h-10 items-center gap-2 self-start border border-gray-200 px-4 text-sm font-semibold text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:self-center"
        >
          <Trash2 size={15} />
          Sepeti Temizle
        </button>
      </div>
    </section>

    <div className="px-4 sm:px-8">
      <SmartBasketPanel />
    </div>

    {/* Cart Content */}
    <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_360px]">

      {/* Products */}
      <section className="min-w-0">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Sepetinizdeki Ürünler
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {totalItems} adet ürün
            </p>
          </div>

          <span className="border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            {items.length} farklı ürün
          </span>
        </div>

        <div className="divide-y divide-gray-100 border border-gray-200 bg-white">
          {items.map((item) => (
            <article
              key={item.productId}
              className="p-4 transition hover:bg-gray-50/50 sm:p-6"
            >
              <div className="flex gap-4 sm:gap-6">
                {/* Product Image */}
                <div className="h-24 w-24 shrink-0 overflow-hidden bg-gray-100 sm:h-32 sm:w-32">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-300">
                      <ShoppingBag size={30} strokeWidth={1.5} />
                    </div>
                  )}
                </div>

                {/* Product Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 text-sm font-bold leading-6 text-gray-900 sm:text-base">
                        {item.name}
                      </h3>

                      <p className="mt-2 text-xs text-gray-500">
                        Stokta {item.stockQuantity} adet
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.productId, item.variantId)
                      }
                      title="Ürünü kaldır"
                      aria-label={`${item.name} ürününü sepetten kaldır`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                    {/* Unit Price */}
                    <div>
                      <p className="text-xs text-gray-400">
                        Birim Fiyat
                      </p>
                      <p className="mt-1 text-base font-bold text-gray-900">
                        {formatPrice(item.price)} ₺
                      </p>
                    </div>

                    <div className="flex items-end gap-5">
                      {/* Quantity */}
                      <div>
                        <p className="mb-2 text-xs text-gray-400">
                          Adet
                        </p>

                        <div className="flex h-10 items-center border border-gray-200">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity - 1,
                                item.variantId
                              )
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Adedi azalt"
                            className="flex h-full w-9 items-center justify-center text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="flex h-full min-w-10 items-center justify-center border-x border-gray-200 px-2 text-sm font-bold text-gray-900">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity + 1,
                                item.variantId
                              )
                            }
                            disabled={
                              item.quantity >= item.stockQuantity
                            }
                            aria-label="Adedi artır"
                            className="flex h-full w-9 items-center justify-center text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Total */}
                      <div className="min-w-24 text-right">
                        <p className="text-xs text-gray-400">
                          Toplam
                        </p>
                        <p className="mt-1 text-base font-extrabold text-gray-900">
                          {formatPrice(item.price * item.quantity)} ₺
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Continue Shopping */}
        <button
          type="button"
          onClick={() => navigate("/customer/businesses")}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-900"
        >
          <ArrowLeft size={16} />
          Alışverişe Devam Et
        </button>

        {/* Security Information */}
        <div className="mt-7 flex items-start gap-4 border border-emerald-100 bg-emerald-50/60 p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-white text-emerald-700">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900">
              Güvenli Alışveriş
            </h3>
            <p className="mt-1 text-xs leading-6 text-gray-600">
              Ödeme işleminiz güvenli ödeme altyapısı üzerinden gerçekleştirilecektir.
            </p>
          </div>
        </div>
      </section>

      {/* Order Summary */}
      <aside className="xl:sticky xl:top-24">
        <div className="border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-5">
            <h2 className="text-lg font-bold text-gray-900">
              Sipariş Özeti
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Siparişinizin ödeme detayları
            </p>
          </div>

          <div className="space-y-5 p-5">
            {/* Items */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">
                Ürün Sayısı
              </span>
              <span className="font-semibold text-gray-900">
                {totalItems} adet
              </span>
            </div>

            {/* Subtotal */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">
                Ara Toplam
              </span>
              <span className="font-semibold text-gray-900">
                {formatPrice(totalPrice)} ₺
              </span>
            </div>

            {/* Shipping */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">
                Kargo
              </span>
              <span className="text-xs font-medium text-gray-400">
                Checkout'ta hesaplanacak
              </span>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-gray-900">
                  Genel Toplam
                </span>
                <span className="text-2xl font-extrabold tracking-tight text-[#176B4D]">
                  {formatPrice(totalPrice)} ₺
                </span>
              </div>

              <p className="mt-2 text-[11px] leading-5 text-gray-400">
                Kargo ücreti ödeme adımında hesaplanacaktır.
              </p>
            </div>

            {/* Checkout */}
            <button
              type="button"
              onClick={() => navigate("/customer/checkout")}
              className="flex h-13 w-full items-center justify-center gap-2 bg-[#176B4D] px-5 text-sm font-bold text-white transition hover:bg-[#12563E]"
            >
              Ödemeye Geç
              <ChevronRight size={18} />
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
              <ShieldCheck size={14} />
              Güvenli ödeme altyapısı
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
);
}