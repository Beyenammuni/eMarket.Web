import { apiClient } from "./client";

export interface CartItem {
  cartItemId: string;
  productId: string;
  variantId?: string | null;
  unitPrice: number;
  currency: number;
  quantity: number;
  totalPrice: number;
  stockQuantity: number;
  productStatus: string;
  businessId: string;
  name: string;
  imageUrl: string | null;
  selectedOptions: {
    groupId: string;
    groupName: string;
    optionId: string;
    optionName: string;
    additionalPrice: number;
  }[];
}

export interface Cart {
  id: string;
  totalItems: number;
  totalAmount: number;
  items: CartItem[];
}

export async function getCart(): Promise<Cart> {
  const response = await apiClient.get<Cart>("/api/cart");
  return response.data;
}

export async function addToCart(
  productId: string,
  quantity = 1,
  variantId?: string | null,
  selectedOptionIds: string[] = []
): Promise<void> {
  await apiClient.post("/api/cart/items", {
    productId,
    quantity,
    ...(variantId ? { variantId } : {}),
    selectedOptionIds,
  });
}

export async function updateCartItem(cartItemId: string, quantity: number): Promise<void> {
  await apiClient.put(`/api/cart/items/lines/${cartItemId}`, { quantity });
}

export async function removeFromCart(cartItemId: string): Promise<void> {
  await apiClient.delete(`/api/cart/items/lines/${cartItemId}`);
}

export async function clearCartApi(): Promise<void> {
  await apiClient.delete("/api/cart");
}

export async function syncCart(): Promise<Cart> {
  return getCart();
}
