import { apiClient } from "./client";


export interface NutritionChatResponse {
  answer: string;
  provider: string;
  model: string;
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