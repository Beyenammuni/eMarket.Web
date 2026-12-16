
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
