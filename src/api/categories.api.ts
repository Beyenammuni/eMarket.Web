import { apiClient } from "./client";

export interface Category {
  id: string;
  name: string;
  status: string;
  createdAt: string;
}

export interface CreateCategoryRequest {
  name: string;
  parentCategoryId: string | null;
}

export interface UpdateCategoryRequest {
  name: string;
}

export async function getCategories(
  businessId: string
): Promise<Category[]> {
  const response = await apiClient.get<Category[]>(
    "/api/categories",
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );

  return response.data;
}

export async function getCategory(
  businessId: string,
  categoryId: string
): Promise<Category> {
  const response = await apiClient.get<Category>(
    `/api/categories/${categoryId}`,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );

  return response.data;
}

export async function createCategory(
  businessId: string,
  data: CreateCategoryRequest
): Promise<Category> {
  const response = await apiClient.post<Category>(
    "/api/categories",
    data,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );

  return response.data;
}

export async function updateCategory(
  businessId: string,
  categoryId: string,
  data: UpdateCategoryRequest
): Promise<Category> {
  const response = await apiClient.put<Category>(
    `/api/categories/${categoryId}`,
    data,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );

  return response.data;
}

export async function activateCategory(
  businessId: string,
  categoryId: string
): Promise<void> {
  await apiClient.patch(
    `/api/categories/${categoryId}/activate`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}

export async function deactivateCategory(
  businessId: string,
  categoryId: string
): Promise<void> {
  await apiClient.patch(
    `/api/categories/${categoryId}/deactivate`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}
