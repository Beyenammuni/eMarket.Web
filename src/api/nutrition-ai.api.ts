import { apiClient } from "./client";

export interface NutritionProduct {
  productId: string;
  businessId: string;
  name: string;
  price: number;
  stockQuantity: number;
  hasNutritionData: boolean;
  dataSource: string | null;
  isNutritionDataVerified: boolean;
  energyKcal: number | null;
  protein: number | null;
  carbohydrates: number | null;
  sugars: number | null;
  addedSugars: number | null;
  fat: number | null;
  saturatedFat: number | null;
  fiber: number | null;
  salt: number | null;
  measurementBasis: string | null;
  productCategory: string | null;
  allergens: string[];
  dietaryClassifications: string[];
  imageUrl: string | null;
  currency: string;
}

export interface NutritionChatResponse {
  answer: string;
  provider: string;
  model: string;
  products: NutritionProduct[];
}

export async function askNutritionAssistant(
  message: string
): Promise<NutritionChatResponse> {
  const response = await apiClient.post<NutritionChatResponse>(
    "/api/customer/nutrition/chat",
    { message }
  );

  return response.data;
}