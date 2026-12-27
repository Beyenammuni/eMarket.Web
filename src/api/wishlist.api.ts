import { apiClient } from "./client";

export interface CustomerWishlistItem {
  productId: string;
  businessId: string;
  businessName: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  imageUrl: string | null;
  stockQuantity: number;
  status: string;
  createdAtUtc: string;
}

export async function getCustomerWishlist(): Promise<CustomerWishlistItem[]> {
  const response = await apiClient.get<CustomerWishlistItem[]>("/api/customer/wishlist");
  return response.data;
}

export async function addCustomerWishlistItem(productId: string): Promise<void> {
  await apiClient.post(`/api/customer/wishlist/${productId}`);
}

export async function removeCustomerWishlistItem(productId: string): Promise<void> {
  await apiClient.delete(`/api/customer/wishlist/${productId}`);
}
