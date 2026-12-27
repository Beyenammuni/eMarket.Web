import { apiClient } from "./client";

export interface ProductReview {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface ProductReviewsResponse {
  productId: string;
  page: number;
  pageSize: number;
  totalCount: number;
  averageRating: number;
  ratingCount: number;
  items: ProductReview[];
}

export interface ReviewableOrder {
  orderId: string;
  orderDate: string;
  alreadyReviewed: boolean;
}

export async function getProductReviews(
  productId: string,
  page = 1,
  pageSize = 10
): Promise<ProductReviewsResponse> {
  const response = await apiClient.get<ProductReviewsResponse>(
    `/api/products/${productId}/reviews`,
    { params: { page, pageSize } }
  );
  return response.data;
}

export async function getReviewableOrders(productId: string): Promise<ReviewableOrder[]> {
  const response = await apiClient.get<ReviewableOrder[]>(
    `/api/products/${productId}/reviewable-orders`
  );
  return response.data;
}

export async function createProductReview(
  productId: string,
  request: { orderId: string; rating: number; title?: string; comment: string }
): Promise<void> {
  await apiClient.post(`/api/products/${productId}/reviews`, request);
}