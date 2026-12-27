
import { apiClient } from "./client";

export interface DailySalesReportItem {
  date: string;
  totalSales: number;
  platformCommission: number;
  sellerNetAmount: number;
  ordersCount: number;
}

export interface AdvancedSalesReport {
  totalSales: number;
  platformCommission: number;
  sellerNetAmount: number;
  paidOrdersCount: number;
  successfulPaymentsCount: number;
  dailySales: DailySalesReportItem[];
}

export interface StorePerformanceReport {
  totalSales: number;
  platformCommission: number;
  sellerNetAmount: number;
  averageOrderValue: number;
  paidOrdersCount: number;
  totalProductsSold: number;
}

export async function getAdvancedSalesReport(
  businessId: string,
  fromUtc: string,
  toUtc: string
): Promise<AdvancedSalesReport> {
  const response = await apiClient.get<AdvancedSalesReport>(
    "/api/seller/reports/advanced-sales",
    {
      params: { businessId, fromUtc, toUtc },
    }
  );

  return response.data;
}

export async function getStorePerformanceReport(
  businessId: string,
  fromUtc: string,
  toUtc: string
): Promise<StorePerformanceReport> {
  const response = await apiClient.get<StorePerformanceReport>(
    "/api/seller/reports/store-performance",
    {
      params: { businessId, fromUtc, toUtc },
    }
  );

  return response.data;
}

export interface OrderStatusAnalyticsItem { status: string; count: number; }
export interface TopOrderedProductItem { productName: string; totalQuantity: number; ordersCount: number; }
export interface AdvancedOrderAnalyticsReport {
  totalOrders: number;
  cancelledOrders: number;
  cancellationRate: number;
  averageProductsPerOrder: number;
  ordersByStatus: OrderStatusAnalyticsItem[];
  topProducts: TopOrderedProductItem[];
}

export async function getAdvancedOrderAnalytics(businessId: string, fromUtc: string, toUtc: string): Promise<AdvancedOrderAnalyticsReport> {
  const response = await apiClient.get<AdvancedOrderAnalyticsReport>(
    "/api/seller/orders/advanced-analytics",
    { params: { businessId, fromUtc, toUtc } }
  );
  return response.data;
}
