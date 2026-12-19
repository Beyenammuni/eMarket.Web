import { apiClient } from "./client";

export interface SellerPlanFeatures {
  dashboard: { advancedAnalytics: boolean; topProducts: boolean; extendedPeriod: boolean };
  reports: { advancedSales: boolean; storePerformance: boolean };
  orders: { advancedAnalytics: boolean };
  inventory: { advancedManagement: boolean };
  staff: { advancedManagement: boolean };
  branches: { management: boolean };
  subscriptions: { management: boolean };
  products: { advancedManagement: boolean };
  ai: { merchantAssistant: boolean };
}

export async function getSellerPlanFeatures(businessId: string): Promise<SellerPlanFeatures> {
  const response = await apiClient.get<SellerPlanFeatures>(
    `/api/businesses/${businessId}/seller-plan-features`
  );
  return response.data;
}

export interface AvailableBusinessMember {
  id: string;
  fullName: string;
  email: string;
  username: string;
}

export async function getAvailableBusinessMembers(businessId: string): Promise<AvailableBusinessMember[]> {
  const response = await apiClient.get<AvailableBusinessMember[]>(
    `/api/businesses/${businessId}/available-members`
  );
  return response.data;
}

export async function removeBusinessMember(businessId: string, userId: string): Promise<void> {
  await apiClient.delete(`/api/businesses/${businessId}/members/${userId}`);
}

export interface BusinessActivityLogItem {
  id: string;
  actorUserId: string;
  targetUserId: string | null;
  action: string;
  description: string;
  createdAt: string;
}

export interface BusinessActivityLogsResponse {
  items: BusinessActivityLogItem[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export async function getBusinessActivityLogs(
  businessId: string,
  page = 1,
  pageSize = 20
): Promise<BusinessActivityLogsResponse> {
  const response = await apiClient.get<BusinessActivityLogsResponse>(
    `/api/businesses/${businessId}/activity-logs`,
    { params: { page, pageSize } }
  );
  return response.data;
}
