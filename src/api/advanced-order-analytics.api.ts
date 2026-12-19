import { apiClient } from "./client";

export interface AdvancedOrderAnalytics {
  totalOrders: number;
  cancelledOrders: number;
  cancellationRate: number;
  averageProductsPerOrder: number;
  ordersByStatus: Array<{ status: string; count: number }>;
  topProducts: Array<{ productName: string; totalQuantity: number; ordersCount: number }>;
}

export async function getAdvancedOrderAnalytics(
  businessId: string,
  fromUtc: string,
  toUtc: string
): Promise<AdvancedOrderAnalytics> {
  const response = await apiClient.get<AdvancedOrderAnalytics>(
    "/api/seller/orders/advanced-analytics",
    { params: { businessId, fromUtc, toUtc } }
  );
  return response.data;
}
