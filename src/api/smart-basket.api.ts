import { apiClient } from "./client";

export interface NutritionBasketTotals {
  energyKcal: number;
  proteinGrams: number;
  carbohydratesGrams: number;
  sugarsGrams: number;
  fatGrams: number;
  saturatedFatGrams: number;
  fiberGrams: number;
  saltGrams: number;
}

export interface UncalculatedBasketItem {
  productId: string;
  productName: string;
  reason: string;
}

export type SmartBasketStockStatus = number | "Available" | "Unavailable" | "InventoryNotReported";

export interface SmartBasketBusinessFulfillment {
  businessId: string;
  businessName: string;
  status: SmartBasketStockStatus;
  eligibleBranchCount: number;
}

export interface SmartBasketNutritionResponse {
  nutrition: {
    totals: NutritionBasketTotals;
    uncalculatedItems: UncalculatedBasketItem[];
    calculatedItemCount: number;
  };
  hasFoodItems: boolean;
  personalAnalysisRequiresConsent: boolean;
  availabilityScope?: string;
  businessFulfillment?: SmartBasketBusinessFulfillment[];
  safety: Array<{
    productId: string;
    productName: string;
    allergenStatus: string;
    conflicts: string[];
    dietaryStatus: string;
  }>;
}

export interface SmartBasketAlternativesResponse {
  items: Array<{
    productId: string;
    productName: string;
    allergenStatus: string;
    dietaryStatuses: string[];
    isNutritionDataVerified: boolean;
    isAvailable: boolean;
    needsReview: boolean;
  }>;
  safeAlternatives: Array<{
    productId: string;
    productName: string;
    price: number;
    currency: number | string;
    dataSource: string;
    measurementBasis: string;
    hasDataForAllGoals: boolean;
    reasons: string[];
  }>;
  nutritionTotalsNote: string;
  hasFoodItems: boolean;
  personalAnalysisRequiresConsent: boolean;
}

export async function getSmartBasketNutrition(): Promise<SmartBasketNutritionResponse> {
  const response = await apiClient.get<SmartBasketNutritionResponse>("/api/cart/nutrition");
  return response.data;
}

export async function analyzeSmartBasket(): Promise<SmartBasketAlternativesResponse> {
  const response = await apiClient.get<SmartBasketAlternativesResponse>(
    "/api/customer/nutrition/smart-basket"
  );
  return response.data;
}
