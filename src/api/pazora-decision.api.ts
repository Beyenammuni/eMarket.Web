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

export interface PazoraSellerBranch {
  id: string;
  name: string;
  city: string;
  district: string;
  isMain: boolean;
  isActive: boolean;
}

export interface PazoraInventoryLot {
  id: string;
  branchId: string;
  productId: string;
  variantId: string | null;
  lotCode: string;
  receivedAtUtc: string;
  expiryDate: string | null;
  quantityReceived: number;
  quantityRemaining: number;
  reservedQuantity: number;
  availableQuantity: number;
  storageCondition: string | null;
  unitCost: number | null;
  costCurrency: string | null;
  storageVerifiedAtUtc: string | null;
  isBlocked: boolean;
  blockReason: string | null;
}

export interface PazoraProducerOffer {
  id: string;
  productId: string;
  availableUnits: number;
  unitPrice: number;
  currency: string;
  leadTimeDays: number;
  isLocal: boolean;
  isVerified: boolean;
  verifiedAtUtc: string | null;
}

export async function getPazoraSellerBranches(businessId: string): Promise<PazoraSellerBranch[]> {
  const { data } = await apiClient.get<PazoraSellerBranch[]>(
    `/api/businesses/${businessId}/branches`
  );
  return data;
}

export async function getPazoraInventoryLots(
  businessId: string,
  branchId?: string
): Promise<PazoraInventoryLot[]> {
  const { data } = await apiClient.get<{ businessId: string; lots: PazoraInventoryLot[] }>(
    "/api/seller/inventory/lots",
    { params: { businessId, ...(branchId ? { branchId } : {}) } }
  );
  return data.lots;
}

export async function receivePazoraInventoryLot(request: {
  businessId: string;
  branchId: string;
  productId: string;
  lotCode: string;
  quantity: number;
  expiryDate: string | null;
  storageCondition: string | null;
  variantId: string | null;
  unitCost?: number | null;
  costCurrency?: string | null;
}): Promise<void> {
  await apiClient.post("/api/seller/inventory/lots", request);
}

export async function verifyPazoraInventoryLotStorage(
  lotId: string,
  businessId: string,
  verificationNote: string
): Promise<void> {
  await apiClient.post(
    `/api/seller/inventory/lots/${lotId}/verify-storage`,
    { verificationNote },
    { params: { businessId } }
  );
}

export async function blockPazoraInventoryLot(
  lotId: string,
  businessId: string,
  reason: string
): Promise<void> {
  await apiClient.post(
    `/api/seller/inventory/lots/${lotId}/block`,
    { reason },
    { params: { businessId } }
  );
}

export async function getPazoraProducerOffers(businessId: string): Promise<PazoraProducerOffer[]> {
  const { data } = await apiClient.get<{ businessId: string; offers: PazoraProducerOffer[] }>(
    "/api/seller/producers/offers",
    { params: { businessId } }
  );
  return data.offers;
}

export async function createPazoraProducerOffer(request: {
  businessId: string;
  productId: string;
  availableUnits: number;
  leadTimeDays: number;
}): Promise<void> {
  await apiClient.post("/api/seller/producers/offers", request);
}


export interface PazoraExpiryWasteOpportunity {
  lotId: string;
  productId: string;
  productName: string;
  lotCode: string;
  expiryDate: string;
  daysUntilExpiry: number;
  availableUnits: number;
  dailySalesRate: number;
  expectedDemandBeforeExpiry: number | null;
  atRiskUnits: number;
  status: "Expired" | "StorageReviewRequired" | "AtRisk" | string;
  unitCost: number | null;
  costCurrency: string | null;
  currentUnitPrice: number;
  currentCurrency: string;
  minimumSellingPrice: number | null;
  maximumSafeDiscountPercent: number | null;
  atRiskCostExposure: number | null;
  markdownEligible: boolean;
  markdownReason: string;
}

export interface PazoraExpiryWasteOpportunityResponse {
  variantLotsExcluded: number;
  opportunities: PazoraExpiryWasteOpportunity[];
}

export async function getPazoraExpiryWasteOpportunities(
  businessId: string,
  branchId: string,
  minimumMarginPercent = 10,
  maximumExpiryHorizonDays = 30
): Promise<PazoraExpiryWasteOpportunityResponse> {
  const { data } = await apiClient.get<PazoraExpiryWasteOpportunityResponse>(
    "/api/seller/inventory/expiry-waste-opportunities",
    {
      params: { businessId, branchId, minimumMarginPercent, maximumExpiryHorizonDays },
      headers: { "X-Business-Id": businessId },
    }
  );
  return data;
}
