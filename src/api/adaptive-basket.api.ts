import { apiClient } from "./client";

export interface AdaptiveBasketRequest {
  budget: number;
  currency: string;
  searchTerm?: string;
  categoryId?: string;
  preferredBusinessId?: string;
  excludedProductIds?: string[];
  candidateLimit?: number;
}

export interface AdaptiveBasketLine {
  productId: string;
  businessId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  availableStock: number;
  reason: string;
}

export interface AdaptiveBasketPlan {
  strategy: string;
  title: string;
  total: number;
  remainingBudget: number;
  totalQuantity: number;
  distinctProducts: number;
  distinctBusinesses: number;
  items: AdaptiveBasketLine[];
  explanations: string[];
}

export interface AdaptiveBasketResponse {
  budget: number;
  currency: string;
  candidateCount: number;
  catalogTotalCount: number;
  plans: AdaptiveBasketPlan[];
}

export async function createAdaptiveBasketPlans(
  request: AdaptiveBasketRequest
): Promise<AdaptiveBasketResponse> {
  const response = await apiClient.post<AdaptiveBasketResponse>(
    "/api/cart/adaptive-plans",
    request
  );
  return response.data;
}
