import { apiClient } from "./client";

export interface MerchantChatResponse {
  answer: string;
  provider: string;
  model: string;
}

export async function askMerchantAssistant(
  message: string
): Promise<MerchantChatResponse> {
  const response = await apiClient.post<MerchantChatResponse>(
    "/api/seller/ai/chat",
    { message }
  );

  return response.data;
}
