import { apiClient } from "./client";

export interface MerchantAiInsights {
  salesSummary: {
    paidOrdersCount: number;
    totalUnitsSold: number;
    totalRevenue: number;
    totalDiscount: number;
    currency: number;
  };
  topProducts: Array<{
    productId: string;
    productName: string;
    quantitySold: number;
    revenue: number;
  }>;
  demandForecast: {
    method: string;
    forecastWindowStartUtc: string;
    forecastWindowEndUtc: string;
    estimatedUnits: number;
    historicalDaysWithSales: number;
    dataCoverage: string;
    accuracyMeasured: boolean;
  };
  operationalInsights: {
    scope: string;
    method: string;
    stockAlerts: Array<{
      productId: string;
      productName: string;
      availableUnits: number;
      severity: string;
    }>;
    reorderSuggestions: Array<{
      productId: string;
      productName: string;
      availableUnits: number;
      suggestedUnits: number;
      estimated14DayDemand: number;
    }>;
    slowMovingProducts: Array<{
      productId: string;
      productName: string;
      unitsLast30Days: number;
      unitsPrevious30Days: number;
    }>;
    salesTrends: Array<{
      productId: string;
      productName: string;
      unitsLast30Days: number;
      unitsPrevious30Days: number;
      changePercent: number | null;
    }>;
    forecastAccuracyMeasured: boolean;
  };
  explanation: string;
  provider: string;
  model: string;
}

export async function getMerchantAiInsights(
  businessId: string,
  fromUtc: string,
  toUtc: string,
  branchId?: string
): Promise<MerchantAiInsights> {
  const response = await apiClient.get<MerchantAiInsights>(
    "/api/seller/ai/insights",
    { params: { businessId, fromUtc, toUtc, branchId } }
  );
  return response.data;
}
