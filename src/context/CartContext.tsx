import { createContext, useContext, useEffect, useState } from "react";
import {
  getCart,
  removeFromCart as removeCartItemApi,
  updateCartItem as updateCartItemApi,
  clearCartApi,
  type CartItem as ApiCartItem,
} from "../api/cart.api";
import { useAuth } from "../auth/AuthContext";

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
  selectedOptions?: {
    groupId: string;
    groupName: string;
    optionId: string;
    optionName: string;
    additionalPrice: number;
  }[];
}

interface CartContextValue {
  items: CartItem[];
  addToCart: (item: CartItem) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function mapApiItems(apiItems: ApiCartItem[]): CartItem[] {
  return apiItems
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
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { isAuthenticated } = useAuth();

  async function refreshCart() {
    const cart = await getCart();
    setItems(mapApiItems(cart.items));
  }

  useEffect(() => {
    let cancelled = false;
    if (!isAuthenticated) {
      setItems([]);
      return;
    }

    async function loadCart() {
      try {
        const cart = await getCart();
        if (!cancelled) setItems(mapApiItems(cart.items));
      } catch (error) {
        console.error("LOAD CART ERROR:", error);
      }
    }

    void loadCart();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  async function addToCart(_item: CartItem) {
    // The API has already persisted the selection. Reload to obtain its authoritative
    // CartItemId, price (including promotions), and option snapshot.
    await refreshCart();
  }

  async function removeFromCart(cartItemId: string) {
    await removeCartItemApi(cartItemId);
    setItems(current => current.filter(item => item.cartItemId !== cartItemId));
  }

  async function updateQuantity(cartItemId: string, quantity: number) {
    const item = items.find(x => x.cartItemId === cartItemId);
    if (!item) return;

    const newQuantity = Math.max(1, Math.min(quantity, item.stockQuantity));
    if (newQuantity === item.quantity) return;

    await updateCartItemApi(cartItemId, newQuantity);
    setItems(current => current.map(x =>
      x.cartItemId === cartItemId ? { ...x, quantity: newQuantity } : x
    ));
  }

  async function clearCart() {
    await clearCartApi();
    setItems([]);
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
