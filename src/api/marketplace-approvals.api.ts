import { apiClient } from "./client";

export type MarketplaceApprovalStatus =
  | "Pending"
  | "Processing"
  | "Succeeded"
  | "Failed"
  | "Unknown";

export interface MarketplaceApprovalItem {
  id: string;
  paymentId: string;
  itemId: string;
  paymentTransactionId: string;
  conversationId: string;
  status: MarketplaceApprovalStatus;
  attemptCount: number;
  lastError: string | null;
  createdAtUtc: string;
  updatedAtUtc: string;
  completedAtUtc: string | null;
  reconciledAtUtc: string | null;
  reconciledByUserId: string | null;
  reconciliationReference: string | null;
  reconciliationNote: string | null;
}

export interface MarketplaceApprovalQueue {
  items: MarketplaceApprovalItem[];
  counts: Record<string, number>;
}

export async function getMarketplaceApprovals(
  status?: MarketplaceApprovalStatus | "All",
  take = 200
): Promise<MarketplaceApprovalQueue> {
  const response = await apiClient.get<MarketplaceApprovalQueue>(
    "/api/admin/marketplace-approvals",
    { params: { status: status && status !== "All" ? status : undefined, take } }
  );
  return response.data;
}

export async function reconcileMarketplaceApproval(
  id: string,
  request: {
    providerEvidenceConfirmed: true;
    providerConfirmedApproved: boolean;
    providerReference: string;
    note: string;
  }
): Promise<{ id: string; status: MarketplaceApprovalStatus; reconciledAtUtc: string }> {
  const response = await apiClient.post(
    `/api/admin/marketplace-approvals/${id}/reconcile`,
    request
  );
  return response.data;
}
