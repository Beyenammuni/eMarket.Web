
import { apiClient } from "./client";

export interface AdminRevenuePoint {
  date: string;
  revenue: number;
}

export interface AdminRecentOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface AdminTopProduct {
  productId: string;
  productName: string;
  totalSold: number;
  revenue: number;
}

export interface AdminDashboardResponse {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;

  totalBusinesses: number;
  activeBusinesses: number;

  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;

  totalOrders: number;
  ordersToday: number;
  pendingPaymentOrders: number;
  paidOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;

  totalRevenue: number;
  revenueToday: number;

  totalPayments: number;
  successfulPayments: number;
  failedPayments: number;

  activeSubscriptions: number;
  cancelledSubscriptions: number;
  subscriptionsDueNext7Days: number;

  revenueTrend: AdminRevenuePoint[];
  recentOrders: AdminRecentOrder[];
  topProducts: AdminTopProduct[];
}

export async function getAdminDashboard(
  days = 30
): Promise<AdminDashboardResponse> {
  const response = await apiClient.get<AdminDashboardResponse>(
    "/api/admin/dashboard",
    { params: { days } }
  );

  return response.data;
}
export interface SellerPlan {
  id: string;
  code: string;
  name: string;
  price: number;
  currency: string;
  durationDays: number;
  isActive: boolean;
  updatedAt: string;
  features: string[];
  usageLimits?: {
    maxBranches: number;
    maxStaffMembers: number;
    maxProducts: number;
  };
}
export async function getSellerPlans(
  activeOnly = false
): Promise<SellerPlan[]> {
  const response = await apiClient.get<SellerPlan[]>(
    "/api/admin/seller-plans/",
    { params: { activeOnly } }
  );

  return response.data;
}

export async function getSellerPlanSubscriptions(): Promise<
  SellerPlanSubscription[]
> {
  const response = await apiClient.get<SellerPlanSubscription[]>(
    "/api/admin/seller-plan-management/subscriptions"
  );

  return response.data;
}

export async function getSellerPlanPayments(): Promise<
  SellerPlanPayment[]
> {
  const response = await apiClient.get<SellerPlanPayment[]>(
    "/api/admin/seller-plan-management/payments"
  );

  return response.data;
}
export interface SellerPlanSubscription {
  id: string;
  businessId: string;
  businessName: string;
  sellerPlanId: string;
  planName: string;
  planPrice: number;
  currency: string;
  status: string;
  startedAt: string;
  expiresAt: string;
  createdAt: string;
}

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
export interface UpdateSellerPlanRequest {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  isActive: boolean;
}

export async function updateSellerPlan(
  request: UpdateSellerPlanRequest
): Promise<void> {
  await apiClient.put(
    `/api/admin/seller-plans/${request.id}`,
    request
  );
}

export async function activateFreeSellerPlan(
  businessId: string,
  sellerPlanId: string
): Promise<{ subscriptionId: string }> {
  const response = await apiClient.post<{ subscriptionId: string }>(
    `/api/businesses/${businessId}/seller-plan-subscription/free`,
    { sellerPlanId }
  );

  return response.data;
}
export async function getAvailableSellerPlans(): Promise<SellerPlan[]> {
  const response = await apiClient.get<SellerPlan[]>(
    "/api/seller-plans"
  );

  return response.data;
}
export interface StartSellerPlanSubscriptionResponse {
  subscriptionId: string;
  paymentId: string;
  paymentUrl: string;
}

export async function startSellerPlanSubscription(
  businessId: string,
  sellerPlanId: string,
  returnUrl: string
): Promise<StartSellerPlanSubscriptionResponse> {
  const response = await apiClient.post<StartSellerPlanSubscriptionResponse>(
    `/api/businesses/${businessId}/seller-plan-subscription`,
    {
      sellerPlanId,
      returnUrl,
    }
  );

  return response.data;
}
export interface CurrentSellerPlanSubscription {
  subscriptionId: string;
  sellerPlanId: string;
  planCode: string;
  planName: string;
  planPrice: number;
  currency: string;
  status: string;
  startedAt: string;
  expiresAt: string;
  isPro: boolean;
  isCurrentlyActive: boolean;
}
export async function getCurrentSellerPlanSubscription(
  businessId: string
): Promise<CurrentSellerPlanSubscription | null> {
  try {
    const response = await apiClient.get<CurrentSellerPlanSubscription>(
      `/api/businesses/${businessId}/seller-plan-subscription/current`
    );

    return response.data;
  } catch (error: any) {
    if (error.response?.status === 404) {
      return null;
    }

    throw error;
  }
}

export interface SellerPlanSubscriptionHistoryItem {
  subscriptionId: string;
  sellerPlanId: string;
  planCode: string;
  planName: string;
  planPrice: number;
  currency: string;
  status: string;
  startedAt: string;
  expiresAt: string;
  createdAt: string;
  isCurrentlyActive: boolean;
}

export async function getSellerPlanSubscriptionHistory(
  businessId: string
): Promise<SellerPlanSubscriptionHistoryItem[]> {
  const response = await apiClient.get<SellerPlanSubscriptionHistoryItem[]>(
    `/api/businesses/${businessId}/seller-plan-subscriptions`
  );
  return response.data;
}
export interface PlatformRevenueCategorySummary {
  category: string;
  currency: string;
  entries: number;
  grossTransactionValue: number;
  recognizedRevenue: number;
  reversedRevenue: number;
  netRevenue: number;
}

export interface PlatformRevenueCurrencySummary {
  currency: string;
  grossTransactionValue: number;
  recognizedRevenue: number;
  reversedRevenue: number;
  netRevenue: number;
}

export interface PlatformRevenueSummary {
  fromUtc: string;
  toUtc: string;
  entryCount: number;
  byCategory: PlatformRevenueCategorySummary[];
  byCurrency: PlatformRevenueCurrencySummary[];
}

export async function getPlatformRevenueSummary(
  fromUtc: string,
  toUtc: string
): Promise<PlatformRevenueSummary> {
  const response = await apiClient.get<PlatformRevenueSummary>(
    "/api/admin/revenue/summary",
    { params: { fromUtc, toUtc } }
  );
  return response.data;
}

export interface B2BRefundablePayment {
  paymentId: string;
  purchaseOrderId: string;
  originalAmount: number;
  currency: string;
  reservedOrRefundedAmount: number;
  refundableAmount: number;
  paymentCreatedAtUtc: string;
}

export interface B2BRefundHistoryItem {
  refundId: string;
  paymentId: string;
  purchaseOrderId: string;
  amount: number;
  currency: string;
  status: "Pending" | "Succeeded" | "Failed" | string;
  providerReference: string | null;
  errorCode: string | null;
  platformCommissionReversalAmount: number;
  createdAtUtc: string;
  completedAtUtc: string | null;
}

export interface B2BRefundManagementResponse {
  refundablePayments: B2BRefundablePayment[];
  refundHistory: B2BRefundHistoryItem[];
}

export async function getB2BRefundManagement(
  take = 50
): Promise<B2BRefundManagementResponse> {
  const response = await apiClient.get<B2BRefundManagementResponse>(
    "/api/admin/b2b/refunds",
    { params: { take } }
  );
  return response.data;
}

export async function createB2BPurchaseOrderRefund(
  purchaseOrderId: string,
  amount: number,
  idempotencyKey: string
): Promise<{ id: string; status: string; amount: number; currency: string }> {
  const response = await apiClient.post(
    `/api/admin/b2b/purchase-orders/${purchaseOrderId}/refund`,
    { amount, idempotencyKey }
  );
  return response.data;
}


export interface B2CRefundableItem {
  paymentId: string;
  orderId: string;
  itemId: string;
  providerTransactionId: string;
  originalPaidAmount: number;
  reservedOrRefundedAmount: number;
  refundableAmount: number;
  currency: string;
  paymentCreatedAtUtc: string;
}

export interface B2CRefundHistoryItem {
  refundId: string;
  paymentId: string;
  orderId: string;
  providerTransactionId: string | null;
  amount: number;
  currency: string;
  status: string;
  providerReference: string | null;
  errorCode: string | null;
  platformCommissionReversalAmount: number;
  createdAtUtc: string;
  completedAtUtc: string | null;
}

export interface B2CRefundManagementResponse {
  refundableItems: B2CRefundableItem[];
  refundHistory: B2CRefundHistoryItem[];
}

export async function getB2CRefundManagement(
  take = 50
): Promise<B2CRefundManagementResponse> {
  const response = await apiClient.get<B2CRefundManagementResponse>(
    "/api/admin/b2c/refunds",
    { params: { take } }
  );
  return response.data;
}

export async function createB2CPaymentRefund(
  paymentId: string,
  providerTransactionId: string,
  amount: number,
  idempotencyKey: string
): Promise<{ id: string; status: string; amount: number; currency: string }> {
  const response = await apiClient.post(
    `/api/admin/b2c/payments/${paymentId}/refunds`,
    { providerTransactionId, amount, idempotencyKey }
  );
  return response.data;
}

export interface SellerPlanRefundHistoryItem {
  id: string;
  sellerPlanPaymentId: string;
  businessId: string;
  businessName: string;
  amount: number;
  currency: string;
  status: string;
  providerReference: string | null;
  errorCode: string | null;
  createdAtUtc: string;
  completedAtUtc: string | null;
}

export async function getSellerPlanRefunds(): Promise<SellerPlanRefundHistoryItem[]> {
  const response = await apiClient.get<SellerPlanRefundHistoryItem[]>(
    "/api/admin/seller-plan-management/refunds"
  );
  return response.data;
}

export async function createSellerPlanRefund(
  paymentId: string,
  idempotencyKey: string
): Promise<{ id: string; status: string; amount: number; currency: string }> {
  const response = await apiClient.post(
    `/api/admin/seller-plan-management/payments/${paymentId}/refund`,
    { idempotencyKey }
  );
  return response.data;
}


export interface IyzicoSettlementBatchSummary {
  id: string;
  fileName: string;
  fileSha256: string;
  currency: string;
  netAmount: number | null;
  totalMerchantPayoutAmount: number | null;
  settlementReferenceCode: string | null;
  bankReferenceCode: string | null;
  bankName: string | null;
  settlementDateUtc: string | null;
  rowCount: number;
  matchedCount: number;
  unmatchedCount: number;
  discrepancyCount: number;
  providerReconciliationStatus: string;
  bankReconciliationStatus: string;
  bankStatementReference: string | null;
  bankStatementAmount: number | null;
  bankStatementCurrency: string | null;
  bankStatementDateUtc: string | null;
  importedAtUtc: string;
}

export interface IyzicoSettlementImportResult {
  duplicate: boolean;
  batch: IyzicoSettlementBatchSummary;
}

export async function getIyzicoSettlementBatches(
  take = 50
): Promise<IyzicoSettlementBatchSummary[]> {
  const response = await apiClient.get<IyzicoSettlementBatchSummary[]>(
    "/api/admin/revenue/settlements",
    { params: { take } }
  );
  return response.data;
}

export async function importIyzicoSettlementFile(
  file: File
): Promise<IyzicoSettlementImportResult> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiClient.post<IyzicoSettlementImportResult>(
    "/api/admin/revenue/settlements/iyzico/import",
    formData
  );
  return response.data;
}

export async function confirmIyzicoBankSettlementMatch(
  batchId: string,
  request: {
    bankReferenceCode: string;
    amount: number;
    currency: string;
    statementDateUtc: string;
  }
): Promise<IyzicoSettlementBatchSummary> {
  const response = await apiClient.post<IyzicoSettlementBatchSummary>(
    `/api/admin/revenue/settlements/${batchId}/bank-match`,
    request
  );
  return response.data;
}


export interface IyzicoSettlementLineSummary {
  id: string;
  rowNumber: number;
  transactionDateUtc: string | null;
  transactionType: string;
  transactionStatus: string | null;
  paymentTransactionId: string | null;
  providerPaymentId: string | null;
  conversationId: string | null;
  currency: string;
  price: number | null;
  paidPrice: number | null;
  iyzicoCommissionFee: number | null;
  settlementAmount: number | null;
  subMerchantPayout: number | null;
  settlementReferenceCode: string | null;
  settlementDateUtc: string | null;
  matchStatus: string;
  matchedPaymentId: string | null;
  matchedSellerPlanPaymentId: string | null;
  matchedRefundId: string | null;
  expectedAmount: number | null;
  differenceAmount: number | null;
  matchNote: string | null;
}

export interface IyzicoSettlementBatchDetail {
  batch: IyzicoSettlementBatchSummary;
  lines: IyzicoSettlementLineSummary[];
}

export async function getIyzicoSettlementBatch(
  batchId: string
): Promise<IyzicoSettlementBatchDetail> {
  const response = await apiClient.get<IyzicoSettlementBatchDetail>(
    `/api/admin/revenue/settlements/${batchId}`
  );
  return response.data;
}


export interface CreateSellerPlanRequest {
  code: string;
  name: string;
  price: number;
  durationDays: number;
  currency: string;
}

export async function createSellerPlan(request: CreateSellerPlanRequest): Promise<{ id: string }> {
  const response = await apiClient.post<{ id: string }>("/api/admin/seller-plans/", request);
  return response.data;
}

export async function approveBusiness(businessId: string): Promise<void> {
  await apiClient.post(`/api/admin/businesses/${businessId}/approve`);
}

export async function closeBusiness(businessId: string): Promise<void> {
  await apiClient.post(`/api/admin/businesses/${businessId}/close`);
}


export interface B2BCommissionPolicy {
  id: string;
  rate: number;
  effectiveFromUtc: string;
  createdAtUtc: string;
  createdByUserId: string;
}

export async function getB2BCommissionPolicy(): Promise<B2BCommissionPolicy | null> {
  try {
    const response = await apiClient.get<B2BCommissionPolicy>("/api/admin/marketplace/b2b-commission-policy");
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 404) return null;
    throw error;
  }
}

export async function updateB2BCommissionPolicy(rate: number): Promise<B2BCommissionPolicy> {
  const response = await apiClient.put<B2BCommissionPolicy>("/api/admin/marketplace/b2b-commission-policy", { rate });
  return response.data;
}


export interface PendingBusinessListItem {
  id: string;
  name: string;
  typeId: number;
  typeName: string;
  createdAt: string;
  isApproved: boolean;
}

export interface PendingBusinessesResponse {
  page: number;
  pageSize: number;
  totalCount: number;
  items: PendingBusinessListItem[];
}

export async function getPendingBusinesses(
  page = 1,
  pageSize = 20
): Promise<PendingBusinessesResponse> {
  const response = await apiClient.get<PendingBusinessesResponse>(
    "/api/admin/businesses/pending",
    { params: { page, pageSize } }
  );
  return response.data;
}
