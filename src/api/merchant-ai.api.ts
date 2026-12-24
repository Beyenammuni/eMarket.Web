import { apiClient } from "./client";

export interface MerchantDataQualityDiagnostic {
  code: string;
  severity: 0 | 1 | 2;
  message: string;
  affectedRecords: number;
}

export interface MerchantSalesDataQualityReport {
  fromUtc: string;
  toUtc: string;
  calendarDays: number;
  daysWithSalesRows: number;
  daysWithoutSalesRows: number;
  isValid: boolean;
  diagnostics: MerchantDataQualityDiagnostic[];
}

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
    sampleDays: number;
    dataCoverage: string;
    accuracyMeasured: boolean;
  };
  productDemandForecasts: Array<{
    productId: string;
    productName: string;
    method: string;
    forecastWindowStartUtc: string;
    forecastWindowEndUtc: string;
    averageDailyUnits: number;
    estimatedUnits: number;
    historicalDaysWithSales: number;
    sampleDays: number;
    dataCoverage: string;
    accuracyMeasured: boolean;
  }>;
  dataQuality: MerchantSalesDataQualityReport;
  operationalInsights: {
    scope: string;
    method: string;
    inventoryProducts: Array<{
      productId: string;
      productName: string;
      availableUnits: number;
    }>;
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

export interface MerchantAiChatResponse {
  answer: string;
  provider: string;
  model: string;
  fromUtc: string;
  toUtc: string;
}

export async function askMerchantAiQuestion(
  businessId: string,
  question: string,
  fromUtc: string,
  toUtc: string,
  branchId?: string
): Promise<MerchantAiChatResponse> {
  const response = await apiClient.post<MerchantAiChatResponse>(
    "/api/seller/ai/chat",
    { businessId, branchId, fromUtc, toUtc, question }
  );
  return response.data;
}


export interface MerchantDemandBacktestProduct {
  productId: string;
  productName: string;
  evaluationWindows: number;
  forecastUnits: number;
  actualUnits: number;
  meanAbsoluteError: number;
  wapePercent: number | null;
  naiveBaselineUnits: number;
  naiveBaselineMae: number;
  naiveBaselineWapePercent: number | null;
  dailyMeanAbsoluteError: number;
  dailyWapePercent: number | null;
  naiveBaselineDailyMeanAbsoluteError: number;
  naiveBaselineDailyWapePercent: number | null;
  seasonalNaiveBaselineUnits: number | null;
  seasonalNaiveBaselineMae: number | null;
  seasonalNaiveBaselineWapePercent: number | null;
  seasonalNaiveDailyMeanAbsoluteError: number | null;
  seasonalNaiveDailyWapePercent: number | null;
  predictionInterval80Evaluations: number;
  predictionInterval80CoveragePercent: number | null;
  predictionInterval80AverageWidthUnits: number | null;
}

export interface MerchantDemandBacktestReport {
  fromUtc: string;
  toUtc: string;
  trainingDays: number;
  horizonDays: number;
  stepDays: number;
  evaluationWindows: number;
  productsEvaluated: number;
  productWindowEvaluations: number;
  forecastUnits: number;
  actualUnits: number;
  meanAbsoluteError: number;
  wapePercent: number | null;
  naiveBaselineUnits: number;
  naiveBaselineWapePercent: number | null;
  products: MerchantDemandBacktestProduct[];
  dataLimitations: string;
  stockoutCensoringEvaluated: boolean;
  dailyMeanAbsoluteError: number;
  dailyWapePercent: number | null;
  naiveBaselineDailyMeanAbsoluteError: number;
  naiveBaselineDailyWapePercent: number | null;
  seasonalNaiveBaselineAvailable: boolean;
  seasonalNaiveBaselineUnits: number | null;
  seasonalNaiveBaselineMae: number | null;
  seasonalNaiveBaselineWapePercent: number | null;
  seasonalNaiveDailyMeanAbsoluteError: number | null;
  seasonalNaiveDailyWapePercent: number | null;
  predictionIntervalMethod: string;
  predictionInterval80Evaluations: number;
  predictionInterval80CoveragePercent: number | null;
  predictionInterval80AverageWidthUnits: number | null;
}

export interface MerchantDemandBacktestResponse {
  accuracyMeasured: boolean;
  scope: string;
  report: MerchantDemandBacktestReport;
}

export async function getMerchantDemandBacktest(
  businessId: string,
  fromUtc?: string,
  toUtc?: string,
  branchId?: string
): Promise<MerchantDemandBacktestResponse> {
  const response = await apiClient.get<MerchantDemandBacktestResponse>(
    "/api/seller/ai/demand-backtest",
    { params: { businessId, branchId, fromUtc, toUtc } }
  );
  return response.data;
}
