import { ShoppingBag, X, Minus, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
}: CartDrawerProps) {
  const navigate = useNavigate();

  const {
    items,
    totalItems,
    totalPrice,
    updateQuantity,
    removeFromCart,
  } = useCart();

  if (!isOpen) {
    return null;
  }

  function handleGoToCart() {
    onClose();
    navigate("/customer/cart");
  }

  return (
    <div className="fixed inset-0 z-100">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-110 flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Sepetim
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {totalItems} ürün
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-900"
            aria-label="Sepeti kapat"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-8 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
                <ShoppingBag
                  size={34}
                  className="text-green-600"
                />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-gray-900">
                Sepetiniz boş
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-6 text-gray-500">
                Beğendiğiniz ürünleri sepetinize ekleyerek
                alışverişe devam edebilirsiniz.
              </p>
            </div>
          ) : (
            <div>
              {items.map((item) => (
                <div
                  key={item.cartItemId ?? `${item.productId}-${item.variantId ?? "default"}-${(item.selectedOptions ?? []).map((option) => option.optionId).sort().join("-")}`}
                  className="border-b border-gray-100 px-6 py-5"
                >
                  <div className="flex gap-4">
                    {/* Product image */}
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ShoppingBag
                            size={28}
                            className="text-gray-300"
                          />
                        </div>
                      )}
                    </div>

                    {/* Product details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-gray-900">
                          {item.name}
                        </h3>

                        <button
                          type="button"
                          onClick={() =>
                            item.cartItemId && removeFromCart(item.cartItemId)
                          }
                          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                          aria-label="Ürünü kaldır"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <ul className="mt-2 space-y-1 text-xs text-gray-500">
                          {item.selectedOptions.map(option => (
                            <li key={option.optionId}>{option.groupName}: {option.optionName}{option.additionalPrice > 0 ? ` (+${option.additionalPrice.toLocaleString("tr-TR")} ₺)` : ""}</li>
                          ))}
                        </ul>
                      )}
                      <p className="mt-2 text-base font-bold text-gray-900">
                        {item.price.toLocaleString("tr-TR", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{" "}
                        ₺
                      </p>

                      <div className="mt-4 flex items-center justify-between">
                        {/* Quantity */}
                        <div className="flex items-center overflow-hidden rounded-lg border border-gray-200">
                          <button
                            type="button"
                            onClick={() =>
                              item.cartItemId && updateQuantity(
                                item.cartItemId,
                                item.quantity - 1
                              )
                            }
                            className="flex h-9 w-9 cursor-pointer items-center justify-center text-gray-500 transition hover:bg-gray-50 hover:text-green-600"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="flex h-9 min-w-10 items-center justify-center border-x border-gray-200 text-sm font-semibold text-gray-900">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              item.cartItemId && updateQuantity(
                                item.cartItemId,
                                item.quantity + 1
                              )
                            }
                            disabled={
                              item.quantity >=
                              item.stockQuantity
                            }
                            className="flex h-9 w-9 cursor-pointer items-center justify-center text-gray-500 transition hover:bg-gray-50 hover:text-green-600 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        {/* Item total */}
                        <span className="text-sm font-bold text-gray-900">
                          {(
                            item.price * item.quantity
                          ).toLocaleString("tr-TR", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{" "}
                          ₺
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 bg-gray-50 px-6 py-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">
                Ara toplam
              </span>

              <span className="text-xl font-bold text-gray-900">
                {totalPrice.toLocaleString("tr-TR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                ₺
              </span>
            </div>

            <button
              type="button"
              onClick={handleGoToCart}
              className="mt-5 flex w-full cursor-pointer items-center justify-center rounded-xl bg-green-600 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-green-700"
            >
              Sepete Git
            </button>

            <button
              type="button"
              onClick={onClose}
              className="mt-2 flex w-full cursor-pointer items-center justify-center rounded-xl px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-white hover:text-gray-900"
            >
              Alışverişe Devam Et
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}