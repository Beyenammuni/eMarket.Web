import { apiClient } from "./client";

export interface SellerPlanPayment {
  id: string;
  businessId: string;
  businessName: string;
  sellerPlanId: string;
  planName: string;
  sellerPlanSubscriptionId: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  verifiedAt: string | null;
}

export async function getSellerPlanPaymentHistory(
  businessId: string
): Promise<SellerPlanPayment[]> {
  const response = await apiClient.get<SellerPlanPayment[]>(
    `/api/businesses/${businessId}/seller-plan-payments`
  );
  return response.data;
}
