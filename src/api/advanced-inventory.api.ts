import { apiClient } from "./client";

export interface AdvancedInventoryResponse {
  totalProducts: number;
  outOfStockCount: number;
  lowStockCount: number;
  totalInventoryValue: number;
  page: number;
  pageSize: number;
  totalCount: number;
  items: Array<{
    name: string;
    sku: string;
    stockQuantity: number;
    unitPrice: number;
    stockValue: number;
  }>;
}

export async function getAdvancedInventory(
  businessId: string,
  page = 1,
  pageSize = 20
): Promise<AdvancedInventoryResponse> {
  const response = await apiClient.get<AdvancedInventoryResponse>(
    "/api/seller/inventory/advanced",
    {
      params: { businessId, page, pageSize },
      headers: { "X-Business-Id": businessId },
    }
  );
  return response.data;
}
