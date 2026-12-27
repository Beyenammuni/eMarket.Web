import { apiClient } from "./client";

export interface B2BSupplyOffer {
  id: string;
  supplierBusinessId: string;
  supplierName: string;
  productId: string;
  productName: string;
  availableUnits: number;
  unitPrice: number;
  currency: string;
  leadTimeDays: number;
  isLocal: boolean;
  verifiedAtUtc: string | null;
}

export interface B2BSupplierPurchaseOrder {
  id: string;
  buyerBusinessId: string;
  supplierBusinessId: string;
  destinationBranchId: string;
  supplyOfferId: string;
  productId: string;
  orderedUnits: number;
  receivedUnits: number;
  outstandingUnits: number;
  unitPriceSnapshot: number;
  currency: string;
  orderedAmount: number;
  receivedAmount: number;
  commissionRateSnapshot: number;
  platformCommissionAmount: number;
  supplierPayableAmount: number;
  status: string;
  paymentConfirmedAtUtc: string | null;
  createdAtUtc: string;
  acceptedAtUtc: string | null;
  completedAtUtc: string | null;
}

export interface B2BProcurementAnalytics {
  businessId: string;
  generatedAtUtc: string;
  summary: {
    totalPurchaseOrders: number;
    openPurchaseOrders: number;
    completedPurchaseOrders: number;
    cancelledOrRejectedPurchaseOrders: number;
  };
  financialsByCurrency: {
    currency: string;
    orderedValue: number;
    receivedSpend: number;
    calculatedPlatformCommission: number;
    supplierPayable: number;
  }[];
  topSuppliers: {
    supplierBusinessId: string;
    supplierName: string;
    currency: string;
    orderCount: number;
    receivedSpend: number;
  }[];
}

export async function getB2BSupplyOffers(businessId: string): Promise<B2BSupplyOffer[]> {
  const { data } = await apiClient.get<{ buyerBusinessId: string; offers: B2BSupplyOffer[] }>(
    "/api/b2b/supply-offers",
    { params: { businessId } }
  );
  return data.offers;
}

export async function getB2BSupplierPurchaseOrders(
  businessId: string
): Promise<B2BSupplierPurchaseOrder[]> {
  const { data } = await apiClient.get<{
    businessId: string;
    purchaseOrders: B2BSupplierPurchaseOrder[];
  }>("/api/b2b/purchase-orders", { params: { businessId } });
  return data.purchaseOrders;
}

export async function createB2BSupplierPurchaseOrder(request: {
  buyerBusinessId: string;
  destinationBranchId: string;
  supplyOfferId: string;
  quantity: number;
}): Promise<B2BSupplierPurchaseOrder> {
  const { data } = await apiClient.post<B2BSupplierPurchaseOrder>(
    "/api/b2b/purchase-orders",
    request
  );
  return data;
}

export async function acceptB2BSupplierPurchaseOrder(
  purchaseOrderId: string,
  supplierBusinessId: string
): Promise<void> {
  await apiClient.post(
    `/api/seller/b2b/purchase-orders/${purchaseOrderId}/accept`,
    null,
    { params: { supplierBusinessId } }
  );
}

export async function rejectB2BSupplierPurchaseOrder(
  purchaseOrderId: string,
  supplierBusinessId: string
): Promise<void> {
  await apiClient.post(
    `/api/seller/b2b/purchase-orders/${purchaseOrderId}/reject`,
    null,
    { params: { supplierBusinessId } }
  );
}

export async function receiveB2BSupplierPurchaseOrder(
  purchaseOrderId: string,
  buyerBusinessId: string,
  request: { quantity: number; lotCode: string; expiryDate: string | null; storageCondition: string | null }
): Promise<void> {
  await apiClient.post(
    `/api/b2b/purchase-orders/${purchaseOrderId}/receive`,
    request,
    { params: { buyerBusinessId } }
  );
}

export async function cancelB2BSupplierPurchaseOrder(
  purchaseOrderId: string,
  businessId: string
): Promise<void> {
  await apiClient.post(
    `/api/b2b/purchase-orders/${purchaseOrderId}/cancel`,
    null,
    { params: { businessId } }
  );
}

export async function getB2BProcurementAnalytics(
  businessId: string
): Promise<B2BProcurementAnalytics> {
  const { data } = await apiClient.get<B2BProcurementAnalytics>(
    "/api/seller/b2b/procurement/analytics",
    { params: { businessId } }
  );
  return data;
}

export interface B2BPurchaseOrderCheckoutResponse {
  paymentId: string;
  purchaseOrderId: string;
  amount: number;
  currency: string;
  paymentUrl: string;
}

export async function createB2BPurchaseOrderCheckout(
  purchaseOrderId: string
): Promise<B2BPurchaseOrderCheckoutResponse> {
  const { data } = await apiClient.post<B2BPurchaseOrderCheckoutResponse>(
    `/api/b2b/purchase-orders/${purchaseOrderId}/checkout`
  );
  return data;
}


export interface ProducerSupplyOffer {
  id: string;
  productId: string;
  availableUnits: number;
  unitPrice: number;
  currency: string;
  leadTimeDays: number;
  minimumOrderQuantity: number | null;
  orderMultipleUnits: number | null;
  isLocal: boolean;
  isVerified: boolean;
  verifiedAtUtc: string | null;
  createdAtUtc: string;
  updatedAtUtc: string | null;
}

export async function getProducerSupplyOffers(businessId: string): Promise<ProducerSupplyOffer[]> {
  const { data } = await apiClient.get<{ businessId: string; offers: ProducerSupplyOffer[] }>(
    "/api/seller/producers/offers",
    { params: { businessId } }
  );
  return data.offers;
}

export async function createProducerSupplyOffer(request: {
  businessId: string;
  productId: string;
  availableUnits: number;
  leadTimeDays: number;
  minimumOrderQuantity: number | null;
  orderMultipleUnits: number | null;
}): Promise<unknown> {
  const { data } = await apiClient.post("/api/seller/producers/offers", request);
  return data;
}
