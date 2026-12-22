import { apiClient } from "./client";

export interface MerchantReplenishmentCalculation {
  serviceLevelPercent: number;
  leadTimeDays: number;
  averageDailyDemand: number;
  dailyDemandStandardDeviation: number;
  leadTimeDemand: number;
  safetyStockUnits: number;
  reorderPointUnits: number;
  eligibleOnHandUnits: number;
  acceptedInboundUnits: number;
  inventoryPositionUnits: number;
  suggestedOrderUnits: number;
  supplierAvailableUnits: number;
  supplierCapacityShortfallUnits: number;
  minimumOrderQuantity: number | null;
  orderMultipleUnits: number | null;
  supplierCanFulfilSuggestion: boolean;
}
export interface MerchantSupplierReplenishmentScenario {
  supplierBusinessId: string;
  isLocal: boolean;
  unitPrice: number;
  currency: string;
  calculation: MerchantReplenishmentCalculation;
}
export interface MerchantProductReplenishment {
  productId: string;
  productName: string;
  branchId: string;
  branchName: string;
  observedDays: number;
  daysWithSales: number;
  eligibleOnHandUnits: number;
  acceptedInboundUnits: number;
  supplierScenarios: MerchantSupplierReplenishmentScenario[];
  warnings: string[];
}
export interface MerchantReplenishmentPlan {
  businessId: string;
  generatedAtUtc: string;
  lookbackDays: number;
  serviceLevelPercent: number;
  products: MerchantProductReplenishment[];
}
export interface MerchantReplenishmentResponse {
  recommendationOnly: boolean;
  purchaseOrderCreated: boolean;
  inventoryMutated: boolean;
  message: string;
  plan: MerchantReplenishmentPlan;
}
export async function getMerchantReplenishmentPlan(
  businessId: string,
  branchId: string,
  serviceLevelPercent = 95,
  lookbackDays = 28
): Promise<MerchantReplenishmentResponse> {
  const { data } = await apiClient.get<MerchantReplenishmentResponse>(
    "/api/seller/ai/replenishment",
    { params: { businessId, branchId, serviceLevelPercent, lookbackDays } }
  );
  return data;
}
