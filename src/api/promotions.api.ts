
import { apiClient } from "./client";

export interface ActivePromotionProduct {
  productId: string;
  businessId: string;
  productName: string;
  originalPrice: number;
  discountedPrice: number;
  currency: string;
  imageUrl: string | null;
  discountType: number;
  discountValue: number;
}

export interface ActivePromotion {
  promotionId: string;
  promotionName: string;
  startsAtUtc: string;
  endsAtUtc: string;
  items: ActivePromotionProduct[];
}

export const getActivePromotions = async (): Promise<ActivePromotion[]> => {
  const response = await apiClient.get<ActivePromotion[]>(
    "/api/promotions/active"
  );

  return response.data;
};
export interface PromotionItem {
  productId: string;
  productName: string;
  originalPrice: number;
  discountedPrice: number;
  currency: string;
  discountType: number;
  discountValue: number;
}

export interface Promotion {
  promotionId: string;
  name: string;
  description: string | null;
  status: string;
  startsAtUtc: string;
  endsAtUtc: string;
  createdAt: string;
  items: PromotionItem[];
}
export const getPromotions = async (
  businessId: string
): Promise<Promotion[]> => {
  const response = await apiClient.get<Promotion[]>("/api/promotions", {
    headers: {
      "X-Business-Id": businessId,
    },
  });

  return response.data;
};

export const getPromotionById = async (
  businessId: string,
  promotionId: string
): Promise<Promotion> => {
  const response = await apiClient.get<Promotion>(
    `/api/promotions/${promotionId}`,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );

  return response.data;
};

export type DiscountType = 1 | 2;

export interface CreatePromotionItemRequest {
  productId: string;
  discountType: DiscountType;
  discountValue: number;
}

export interface CreatePromotionRequest {
  name: string;
  description: string | null;
  startsAtUtc: string;
  endsAtUtc: string;
  items: CreatePromotionItemRequest[];
}

export interface PromotionActionResponse {
  promotionId: string;
  name: string;
  status: string;
  startsAtUtc: string;
  endsAtUtc: string;
  items: CreatePromotionItemRequest[];
}

export const createPromotion = async (
  businessId: string,
  data: CreatePromotionRequest
): Promise<PromotionActionResponse> => {
  const response = await apiClient.post<PromotionActionResponse>(
    "/api/promotions",
    data,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );

  return response.data;
};

export const updatePromotion = async (
  businessId: string,
  promotionId: string,
  data: CreatePromotionRequest
): Promise<PromotionActionResponse> => {
  const response = await apiClient.put<PromotionActionResponse>(
    `/api/promotions/${promotionId}`,
    {
      promotionId,
      ...data,
    },
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );

  return response.data;
};


export const activatePromotion = async (
  businessId: string,
  promotionId: string
): Promise<void> => {
  await apiClient.post(
    `/api/promotions/${promotionId}/activate`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
};

export const pausePromotion = async (
  businessId: string,
  promotionId: string
): Promise<void> => {
  await apiClient.post(
    `/api/promotions/${promotionId}/pause`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
};

export const cancelPromotion = async (
  businessId: string,
  promotionId: string
): Promise<void> => {
  await apiClient.post(
    `/api/promotions/${promotionId}/cancel`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
};
