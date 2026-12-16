import { apiClient } from "./client";

export interface SellerDashboardResponse {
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

  revenueTrend: SellerRevenuePoint[];
  recentOrders: SellerRecentOrder[];
  topProducts: SellerTopProduct[];
}

export interface SellerRevenuePoint {
  date: string;
  revenue: number;
}

export interface SellerRecentOrder {
  orderId: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface SellerTopProduct {
  productId: string;
  productName: string;
  quantitySold: number;
  revenue: number;
}


export async function getSellerDashboard(
  days = 30,
  businessId?: string
) {
  const params = new URLSearchParams();
  params.set("days", String(days));

  if (businessId) {
    params.set("businessId", businessId);
  }

  const response = await apiClient.get<SellerDashboardResponse>(
    `/api/seller/dashboard?${params.toString()}`
  );

  return response.data;
}

