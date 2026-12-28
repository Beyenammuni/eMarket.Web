import { apiClient } from "./client";

export interface MerchantSurplusOpportunity {
  productId: string;
  productName: string;
  availableUnits: number;
  estimated14DayDemand: number;
  estimatedExcessUnits: number;
  estimatedStockCoverDays: number | null;
  signal: string;
  recommendedAction: string;
  confidence: "Low" | "Moderate" | string;
  requiresExpiryReview: boolean;
}

export interface MerchantSurplusOpportunitiesResponse {
  businessId: string;
  branchId: string | null;
  asOfUtc: string;
  method: string;
  inventoryBasis?: string;
  excludedUntrackedStockUnits?: number;
  productsWithExcludedUntrackedStock?: number;
  lotInventoryMismatchUnits?: number;
  isExpiryAware: boolean;
  isMeasuredWasteReduction: boolean;
  opportunities: MerchantSurplusOpportunity[];
}

export async function getMerchantSurplusOpportunities(
  businessId: string,
  branchId?: string
): Promise<MerchantSurplusOpportunitiesResponse> {
  const response = await apiClient.get<MerchantSurplusOpportunitiesResponse>(
    "/api/seller/inventory/surplus-opportunities",
    {
      params: {
        businessId,
        ...(branchId ? { branchId } : {}),
      },
    }
  );

  return response.data;
}
