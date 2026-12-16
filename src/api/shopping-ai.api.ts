
import { apiClient } from "./client";

export interface ShoppingChatResponse {
  answer: string;
  provider: string;
  model: string;
}

export async function askShoppingAssistant(
  message: string
): Promise<ShoppingChatResponse> {
  const response = await apiClient.post<ShoppingChatResponse>(
    "/api/customer/shopping/chat",
    { message }
  );

  return response.data;
}
