import { apiClient } from "./client";

export interface Business {
  id: string;
  name: string;
  typeId: number;
  typeName: string;
  status: string;
  supportsSubscriptions: boolean;
  createdAt: string;
}
export async function getMyBusinesses(): Promise<Business[]> {
  const response = await apiClient.get<Business[]>(
    "/api/businesses/my"
  );

  return response.data;
}
export interface BusinessMember {
  userId: string;
  role: string;
  isActive: boolean;
  joinedAt: string;
}

export async function getBusinessMembers(
  businessId: string
): Promise<BusinessMember[]> {
  const response = await apiClient.get<BusinessMember[]>(
    `/api/businesses/${businessId}/Member`
  );

  return response.data;
}
export interface AddBusinessMemberRequest {
  businessId: string;
  userId: string;
  role: number;
}

export async function addBusinessMember(
  request: AddBusinessMemberRequest
): Promise<void> {
  await apiClient.post(
    `/api/businesses/${request.businessId}/members`,
    request
  );
}
export async function changeBusinessMemberRole(
  businessId: string,
  userId: string,
  role: number
): Promise<void> {
  await apiClient.put(
    `/api/businesses/${businessId}/members/${userId}/role`,
    {
      businessId,
      userId,
      role,
    }
  );
}
export async function deleteProduct(
  businessId: string,
  productId: string
): Promise<void> {
  await apiClient.delete(
    `/api/products/${productId}`,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}
export interface SellerDashboard {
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

  revenueTrend: {
    date: string;
    revenue: number;
  }[];

  recentOrders: {
    orderId: string;
    totalAmount: number;
    status: string;
    createdAt: string;
  }[];

  topProducts: {
    productId: string;
    productName: string;
    quantity: number;
    revenue: number;
  }[];
}
export async function getSellerDashboard(days = 30) {
  const response = await apiClient.get<SellerDashboard>(
    `/api/seller/dashboard?days=${days}`
  );

  return response.data;
}
export async function getActiveBusinesses(): Promise<Business[]> {
  const response = await apiClient.get<Business[]>(
    "/api/businesses/active"
  );

  return response.data;
}
export async function getBusinessById(
  businessId: string
): Promise<Business> {
  const response = await apiClient.get<Business>(
    `/api/businesses/${businessId}`
  );

  return response.data;
}
export interface CreateBusinessRequest {
  name: string;
  type: number;
  merchantType: number;
  legalName: string;
  identityNumber: string | null;
  taxNumber: string | null;
  taxOffice: string | null;
  email: string;
  phoneNumber: string;
  address: string;
  city: string;
  country: string;
  iban: string;
}
export interface CreateBusinessResponse {
  id: string;
  name: string;
  type: number;
  typeName: string;
}

export async function createBusiness(
  request: CreateBusinessRequest
): Promise<CreateBusinessResponse> {
  const response = await apiClient.post<CreateBusinessResponse>(
    "/api/businesses",
    request
  );

  return response.data;
}
export interface UpdateBusinessRequest {
  name: string;
  type: number;
  email: string;
  phoneNumber: string;
  address: string;
  city: string;
  country: string;
  legalName: string;
  identityNumber: string | null;
  taxNumber: string | null;
  taxOffice: string | null;
}
export async function updateBusiness(
  businessId: string,
  request: UpdateBusinessRequest
): Promise<void> {
  await apiClient.put(
    `/api/businesses/${businessId}`,
    request
  );
}

export async function suspendBusiness(
  businessId: string
): Promise<void> {
  await apiClient.post(
    `/api/businesses/${businessId}/suspend`
  );
}
export async function activateBusiness(
  businessId: string
): Promise<void> {
  await apiClient.post(
    `/api/businesses/${businessId}/activate`
  );
}
export async function setBusinessSubscriptionSupport(
  businessId: string,
  enabled: boolean
): Promise<void> {
  await apiClient.put(
    `/api/businesses/${businessId}/subscription-support`,
    { enabled }
  );
}

export interface SellerPlanFeatures {
  dashboard: {
    advancedAnalytics: boolean;
    topProducts: boolean;
    extendedPeriod: boolean;
  };
  reports: {
    advancedSales: boolean;
    storePerformance: boolean;
  };
  orders: {
    advancedAnalytics: boolean;
  };
  inventory: {
    advancedManagement: boolean;
  };
  staff: {
    advancedManagement: boolean;
  };
  branches: {
    management: boolean;
  };
  subscriptions: {
    management: boolean;
  };
  products: {
    advancedManagement: boolean;
  };
  ai: {
    merchantAssistant: boolean;
    demandForecasting: boolean;
  };
}

export async function getSellerPlanFeatures(
  businessId: string
): Promise<SellerPlanFeatures> {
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

export async function getAvailableBusinessMembers(
  businessId: string
): Promise<AvailableBusinessMember[]> {
  const response = await apiClient.get<AvailableBusinessMember[]>(
    `/api/businesses/${businessId}/available-members`
  );

  return response.data;
}

export async function removeBusinessMember(
  businessId: string,
  userId: string
): Promise<void> {
  await apiClient.delete(
    `/api/businesses/${businessId}/members/${userId}`
  );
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
    {
      params: { page, pageSize },
    }
  );

  return response.data;
}


export interface BusinessMemberPermission {
  permission: string;
  isGranted: boolean | null;
}

export async function getBusinessMemberPermissions(
  businessId: string,
  userId: string
): Promise<BusinessMemberPermission[]> {
  const response = await apiClient.get<BusinessMemberPermission[]>(
    `/api/businesses/${businessId}/members/${userId}/permissions`
  );
  return response.data;
}

export async function setBusinessMemberPermission(
  businessId: string,
  userId: string,
  permission: string,
  isGranted: boolean | null
): Promise<void> {
  await apiClient.put(
    `/api/businesses/${businessId}/members/${userId}/permissions`,
    { permission, isGranted }
  );
}
