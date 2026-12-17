import { apiClient } from "./client";

/** Seller AI insights endpoint exposed by the backend (GET /api/seller/ai/insights). */
export async function getMerchantAiInsights(
  branchId?: string,
  fromUtc?: string,
  toUtc?: string
): Promise<unknown> {
  const { data } = await apiClient.get("/api/seller/ai/insights", {
    params: { branchId, fromUtc, toUtc },
  });
  return data;
}

/** Subscription payment endpoints. */
export async function getSubscriptionPayment(subscriptionId: string): Promise<unknown> {
  const { data } = await apiClient.get(`/api/payments/subscriptions/${subscriptionId}`);
  return data;
}

export async function completeSubscriptionCheckout(
  paymentId: string,
  token: string
): Promise<void> {
  await apiClient.post("/api/payments/subscriptions/complete", { paymentId, token });
}
