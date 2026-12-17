import { apiClient } from "./client";

export type AllergenType =
  | 1 | 2 | 3 | 4 | 5 | 6 | 7
  | 8 | 9 | 10 | 11 | 12 | 13 | 14;
export type DietaryPreference = 1 | 2 | 3 | 4 | 5;
export type NutritionGoal = 1 | 2 | 3 | 4 | 5 | 6;

export interface CustomerHealthProfile {
  userId: string;
  hasActiveConsent: boolean;
  consentVersion: string | null;
  consentGrantedAt: string | null;
  consentRevokedAt: string | null;
  allergies: AllergenType[];
  dietaryPreferences: DietaryPreference[];
  nutritionGoals: NutritionGoal[];
  createdAt: string;
  updatedAt: string;
}

export async function getCustomerHealthProfile(): Promise<CustomerHealthProfile> {
  const { data } = await apiClient.get<CustomerHealthProfile>("/api/customer/health-profile/");
  return data;
}

export async function grantHealthProfileConsent(consentVersion: string): Promise<CustomerHealthProfile> {
  const { data } = await apiClient.post<CustomerHealthProfile>("/api/customer/health-profile/consent", { consentVersion });
  return data;
}

export async function revokeHealthProfileConsent(): Promise<void> {
  await apiClient.delete("/api/customer/health-profile/consent");
}

export async function addCustomerAllergy(allergen: AllergenType): Promise<void> {
  await apiClient.post("/api/customer/health-profile/allergies", { allergen });
}

export async function removeCustomerAllergy(allergen: AllergenType): Promise<void> {
  await apiClient.delete(`/api/customer/health-profile/allergies/${allergen}`);
}

export async function setCustomerDietaryPreferences(preferences: DietaryPreference[]): Promise<void> {
  await apiClient.put("/api/customer/health-profile/dietary-preferences", { preferences });
}

export async function setCustomerNutritionGoals(goals: NutritionGoal[]): Promise<void> {
  await apiClient.put("/api/customer/health-profile/nutrition-goals", { goals });
}

export interface NutritionRecommendation {
  productId: string;
  productName: string;
  price: number;
  currency: number;
  dataSource: string;
  measurementBasis: number;
  hasDataForAllGoals: boolean;
  reasons: string[];
}

export async function getNutritionRecommendations(
  take = 20,
  maxBudget?: number,
): Promise<NutritionRecommendation[]> {
  const { data } = await apiClient.get<NutritionRecommendation[]>(
    "/api/customer/nutrition/recommendations",
    {
      params: {
        take,
        ...(maxBudget !== undefined ? { maxBudget, currency: 0 } : {}),
      },
    },
  );
  return data;
}

export async function analyzeProductNutrition(productId: string): Promise<unknown> {
  const { data } = await apiClient.get(`/api/customer/nutrition/products/${productId}/analysis`);
  return data;
}

export async function searchNutritionProducts(criteria: Record<string, unknown>): Promise<unknown> {
  const { data } = await apiClient.post("/api/customer/nutrition/products/search", criteria);
  return data;
}

export async function askNutritionAssistant(message: string): Promise<unknown> {
  const { data } = await apiClient.post("/api/customer/nutrition/chat", { message });
  return data;
}
