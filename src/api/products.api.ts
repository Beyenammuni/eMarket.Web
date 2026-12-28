import { apiClient } from "./client";


export interface ProductVariant {
  id: string;
  name: string;
  sku: string | null;
  price: number;
  stockQuantity: number;
  isActive: boolean;
  promotion?: PromotionPrice | null;
}

export interface Product {
  id: string;
  businessId: string;
  categoryId: string;
  name: string;
  description: string; // جديد
  price: number;
  currency?: number | string;
  imageUrl: string | null;
  images?: ProductImage[];
  stockQuantity: number;
  status: string;
  variants?: ProductVariant[];
  promotion?: PromotionPrice | null;
}

export interface GetProductsResponse {
  items: Product[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export async function getProducts(
  businessId?: string,
  page = 1,
  pageSize = 10,
  search?: string,
  sortBy?: string,
  sortDescending = false,
  activeOnly = false,
  inStockOnly = false,
  branchId?: string
): Promise<GetProductsResponse> {
  const response = await apiClient.get<GetProductsResponse>(
    "/api/products",
    {
      params: {
        ...(businessId ? { businessId } : {}),
        page,
        pageSize,
        ...(search?.trim() ? { search: search.trim() } : {}),
        ...(sortBy ? { sortBy } : {}),
        sortDescending,
        activeOnly,
        inStockOnly,
        ...(branchId ? { branchId } : {}),
      },
    }
  );

  return response.data;
}
export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  currency: 3;
  sku: string;
  categoryId: string;
  imageUrl: string;
  imageUrls?: string[];
}

export async function createProduct(
  businessId: string,
  data: CreateProductRequest
): Promise<Product> {
  const response = await apiClient.post<Product>(
    "/api/products",
    data,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );

  return response.data;
}
export interface UpdateProductRequest {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  categoryId: string;
  imageUrl: string;
  currency: 3;
  imageUrls?: string[];
}

export async function updateProduct(
  businessId: string,
  data: UpdateProductRequest
): Promise<Product> {
  const response = await apiClient.put<Product>(
    `/api/products/${data.id}`,
    data,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );

  return response.data;
}

export interface ProductImage {
  id: string;
  imageUrl: string;
  altText: string;
  displayOrder: number;
  isPrimary: boolean;
}

export interface ProductDetails extends Product {
  description: string;
  sku: string;
  createdAt: string;
  variants: ProductVariant[];
  optionGroups: ProductOptionGroup[];
  nutrition?: ProductNutritionProfile | null;
  allergens?: ProductAllergen[];
  allergenInformationStatus?: string;
}

export interface ProductNutritionProfile {
  measurementBasis: string;
  energyKcal?: number | null;
  protein?: number | null;
  carbohydrates?: number | null;
  sugars?: number | null;
  addedSugars?: number | null;
  fat?: number | null;
  saturatedFat?: number | null;
  transFat?: number | null;
  fiber?: number | null;
  salt?: number | null;
  sodiumMg?: number | null;
  potassiumMg?: number | null;
  phosphorusMg?: number | null;
  cholesterolMg?: number | null;
  ingredients?: string | null;
  dataSource?: string | null;
  isVerified: boolean;
  lastVerifiedAt?: string | null;
}

export interface ProductAllergen {
  allergen: string;
  presence: string;
}

export async function getPublicProduct(productId: string): Promise<ProductDetails> {
  const response = await apiClient.get<ProductDetails>(`/api/products/${productId}`);
  return response.data;
}
export async function getProduct(
  businessId: string,
  productId: string
): Promise<ProductDetails> {
  const response = await apiClient.get<ProductDetails>(
    `/api/products/${productId}`,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );

  return response.data;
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
export async function activateProduct(
  businessId: string,
  productId: string
): Promise<void> {
  await apiClient.patch(
    `/api/products/${productId}/activate`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}

export async function deactivateProduct(
  businessId: string,
  productId: string
): Promise<void> {
  await apiClient.patch(
    `/api/products/${productId}/deactivate`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}
export async function addProductStock(
  businessId: string,
  productId: string,
  quantity: number,
  branchId: string
): Promise<void> {
  await apiClient.patch(
    `/api/products/${productId}/stock/add`,
    { branchId, quantity },
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}

export async function removeProductStock(
  businessId: string,
  productId: string,
  quantity: number,
  branchId: string
): Promise<void> {
  await apiClient.patch(
    `/api/products/${productId}/stock/remove`,
    { branchId, quantity },
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}
export interface ProductOption {
  id: string;
  name: string;
  additionalPrice: number;
  isActive: boolean;
  displayOrder: number;
}


export interface ProductOptionGroup {
  id: string;
  name: string;
  isRequired: boolean;
  minSelections: number;
  maxSelections: number;
  displayOrder: number;
  isActive?: boolean;
  options: ProductOption[];
}
export interface AddProductVariantRequest {
  name: string;
  sku: string | null;
  price: number;
  stockQuantity: number;
}

export interface AddProductOptionGroupRequest {
  name: string;
  isRequired: boolean;
  minSelections: number;
  maxSelections: number;
  displayOrder: number;
}

export interface AddProductOptionRequest {
  name: string;
  additionalPrice: number;
  displayOrder: number;
}
export async function addProductVariant(
  businessId: string,
  productId: string,
  data: AddProductVariantRequest
): Promise<void> {
  await apiClient.post(
    `/api/products/${productId}/variants`,
    data,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}

export async function addProductOptionGroup(
  businessId: string,
  productId: string,
  data: AddProductOptionGroupRequest
): Promise<void> {
  await apiClient.post(
    `/api/products/${productId}/option-groups`,
    data,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}

export async function addProductOption(
  businessId: string,
  productId: string,
  optionGroupId: string,
  data: AddProductOptionRequest
): Promise<void> {
  await apiClient.post(
    `/api/products/${productId}/option-groups/${optionGroupId}/options`,
    data,
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}
export interface PromotionPrice {
  originalPrice: number;
  discountedPrice: number;
  discountType: number;
  discountValue: number;
  promotionName: string;
}