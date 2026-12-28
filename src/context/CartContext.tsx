import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  getCart,
  type Cart,
  removeFromCart as removeCartItemApi,
  updateCartItem as updateCartItemApi,
  clearCartApi,
} from "../api/cart.api";
export interface CartItem {
  cartItemId?: string;
  productId: string;
  variantId?: string | null;
  businessId: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  quantity: number;
  stockQuantity: number;
  selectedOptions?: { groupId: string; groupName: string; optionId: string; optionName: string; additionalPrice: number }[];
}
import { useAuth } from "../auth/AuthContext";

interface CartContextValue {
  items: CartItem[];
  addToCart: (item: CartItem) => void;removeFromCart: (
  productId: string,
  variantId?: string | null
) => Promise<void>;

updateQuantity: (
  productId: string,
  quantity: number,
  variantId?: string | null
) => Promise<void>;
clearCart: () => Promise<void>;
  refreshCart: () => Promise<Cart>;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextValue | undefined>(
  undefined
);

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { isAuthenticated } = useAuth();

  const refreshCart = useCallback(async () => {
    const cart = await getCart();
    const loadedItems: CartItem[] = cart.items
      .filter(item => item.productStatus === "Active" && item.stockQuantity > 0)
      .map(item => ({
        cartItemId: item.cartItemId,
        productId: item.productId,
        businessId: item.businessId,
        variantId: item.variantId ?? null,
        name: item.name,
        price: item.unitPrice,
        imageUrl: item.imageUrl,
        quantity: Math.min(item.quantity, item.stockQuantity),
        stockQuantity: item.stockQuantity,
        selectedOptions: item.selectedOptions ?? [],
      }));
    setItems(loadedItems);
    return cart;
  }, []);

useEffect(() => {
  let cancelled = false;
if (!isAuthenticated) {
  setItems([]);
  return;
}
  async function loadCart() {
    try {
      const cart = await getCart();
      console.log(
  "CART FROM BACKEND:",
  cart.items.map((item) => ({
    productId: item.productId,
    name: item.name,
    businessId: item.businessId,
    status: item.productStatus,
    stock: item.stockQuantity,
  }))
);


      if (cancelled) return;

      const loadedItems: CartItem[] = cart.items
        .filter(
          (item) =>
            item.productStatus === "Active" &&
            item.stockQuantity > 0
        )
        .map((item) => ({
          cartItemId: item.cartItemId,
          productId: item.productId,
          businessId: item.businessId,
          variantId: item.variantId ?? null,
          name: item.name,
          price: item.unitPrice,
          imageUrl: item.imageUrl,
          quantity: Math.min(
            item.quantity,
            item.stockQuantity
          ),
          stockQuantity: item.stockQuantity,
          selectedOptions: item.selectedOptions ?? [],
        }));
        const businessIds = [
  ...new Set(loadedItems.map((item) => item.businessId)),
];

if (businessIds.length > 1) {
  console.warn(
    "Cart contains products from multiple businesses:",
    businessIds
  );
}
      setItems(loadedItems);
    } catch (error) {
      console.error("LOAD CART ERROR:", error);
    }
  }

  loadCart();

  return () => {
    cancelled = true;
  };
}, [isAuthenticated]);
 function addToCart(item: CartItem) {
  setItems((currentItems) => {
    const selectedOptionKey = (value: CartItem) =>
      (value.selectedOptions ?? [])
        .map((option) => option.optionId)
        .sort()
        .join("|");
    const existingItem = currentItems.find(
      (x) =>
        x.productId === item.productId &&
        (x.variantId ?? null) === (item.variantId ?? null) &&
        selectedOptionKey(x) === selectedOptionKey(item)
    );

    if (existingItem) {
      return currentItems.map((x) =>
        x.productId === item.productId &&
        (x.variantId ?? null) === (item.variantId ?? null) &&
        selectedOptionKey(x) === selectedOptionKey(item)
          ? {
              ...x,
              quantity: Math.min(
                x.quantity + item.quantity,
                x.stockQuantity
              ),
            }
          : x
      );
    }

    return [...currentItems, item];
  });

  // The API creates the canonical cart-line ID. Re-read the cart after the
  // successful add so subsequent PUT/DELETE operations address that line.
  void refreshCart().catch((error) => {
    console.error("REFRESH CART AFTER ADD ERROR:", error);
  });
}

 
 async function removeFromCart(cartItemId: string) {
  await removeCartItemApi(cartItemId);
  setItems((currentItems) =>
    currentItems.filter((item) => item.cartItemId !== cartItemId)
  );
}

  async function updateQuantity(cartItemId: string, quantity: number) {
  const item = items.find((candidate) => candidate.cartItemId === cartItemId);
  if (!item) return;

  const newQuantity = Math.max(1, Math.min(quantity, item.stockQuantity));
  if (newQuantity === item.quantity) return;

  await updateCartItemApi(cartItemId, newQuantity);
  setItems((currentItems) =>
    currentItems.map((candidate) =>
      candidate.cartItemId === cartItemId
        ? { ...candidate, quantity: newQuantity }
        : candidate
    )
  );
}
  const clearCart = useCallback(async () => {
    await clearCartApi();
    setItems([]);
  }, []);


  const totalItems = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}
