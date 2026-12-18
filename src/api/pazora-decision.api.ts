import { apiClient } from "./client";

export interface PazoraDecisionBranch {
  branchId: string;
  businessId: string;
  businessName: string;
  branchName: string;
  city: string;
  district: string;
}

export interface PazoraDecisionNeed {
  productId: string;
  requiredUnits: number;
  priority?: number;
}

export interface PazoraDecisionPlanRequest {
  branchIds: string[];
  plan: {
    budget: number;
    currency: string;
    planningDays: number;
    minimumRemainingShelfLifeDays: number;
    needs: PazoraDecisionNeed[];
    retailPlanningHorizonDays: number;
    nearExpiryWindowDays: number;
    procurementBudget?: number;
    preferLocalProducers: boolean;
  };
}

export interface PazoraBasketAllocation {
  productId: string;
  lotId: string;
  branchId: string;
  lotCode: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  expiryDate: string | null;
}

export interface PazoraDecisionPlan {
  householdBudget: number;
  householdBasketTotal: number;
  remainingHouseholdBudget: number;
  currency: string;
  householdBasket: PazoraBasketAllocation[];
  householdNeeds: {
    productId: string;
    requestedUnits: number;
    allocatedUnits: number;
    unfulfilledUnits: number;
  }[];
  nearExpiryReviews: {
    lotId: string;
    productId: string;
    branchId: string;
    lotCode: string;
    availableUnits: number;
    expiryDate: string;
    daysUntilExpiry: number;
    action: string;
  }[];
  demandForecasts: {
    productId: string;
    branchId: string;
    estimatedUnits: number;
    sampleDays: number;
    daysWithSales: number;
    confidence: string;
    method: string;
  }[];
  procurementNeeds: {
    productId: string;
    forecastDemandUnits: number;
    eligibleStockUnits: number;
    suggestedProcurementUnits: number;
    uncoveredUnits: number;
    allocations: {
      producerId: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      leadTimeDays: number;
      isLocal: boolean;
    }[];
  }[];
  warnings: string[];
}

export interface PazoraDecisionPlanResponse {
  recommendationOnly: boolean;
  checkoutReservationCreated: boolean;
  message: string;
  decision: PazoraDecisionPlan;
}

export async function getPazoraDecisionBranches(): Promise<PazoraDecisionBranch[]> {
  const { data } = await apiClient.get<PazoraDecisionBranch[]>(
    "/api/customer/pazora/decision-branches"
  );
  return data;
}

export async function createPazoraDecisionPlan(
  request: PazoraDecisionPlanRequest
): Promise<PazoraDecisionPlanResponse> {
  const { data } = await apiClient.post<PazoraDecisionPlanResponse>(
    "/api/customer/pazora/decision-plan",
    request
  );
  return data;
}
