import { apiClient } from "./client";

/**
 * Backend endpoints that previously had no corresponding frontend client.
 * Route paths and HTTP verbs are aligned with eMarket.Api endpoint mappings.
 */

// Authentication
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
export async function changePassword(data: ChangePasswordRequest): Promise<void> {
  await apiClient.post("/api/auth/change-password", data);
}
export async function logout(): Promise<void> {
  await apiClient.post("/api/auth/logout");
}
export async function setMyIdentityNumber(identityNumber: string): Promise<void> {
  await apiClient.put("/api/auth/identity-number", { identityNumber });
}

// Product nutrition
export interface ProductNutritionProfile {
  measurementBasis: string | number;
  energyKcal: number | null;
  protein: number | null;
  carbohydrates: number | null;
  sugars: number | null;
  addedSugars: number | null;
  fat: number | null;
  saturatedFat: number | null;
  transFat: number | null;
  fiber: number | null;
  salt: number | null;
  sodiumMg: number | null;
  potassiumMg: number | null;
  phosphorusMg: number | null;
  cholesterolMg: number | null;
  ingredients: string | null;
  dataSource: string;
  isVerified: boolean;
  lastVerifiedAt: string | null;
}
export interface UpdateProductNutritionRequest {
  productId: string;
  measurementBasis: string | number;
  energyKcal: number | null;
  protein: number | null;
  carbohydrates: number | null;
  sugars: number | null;
  addedSugars: number | null;
  fat: number | null;
  saturatedFat: number | null;
  transFat: number | null;
  fiber: number | null;
  salt: number | null;
  sodiumMg: number | null;
  potassiumMg: number | null;
  phosphorusMg: number | null;
  cholesterolMg: number | null;
  ingredients: string | null;
}
export async function getProductNutrition(productId: string, businessId: string): Promise<ProductNutritionProfile> {
  const { data } = await apiClient.get<ProductNutritionProfile>(`/api/products/${productId}/nutrition`, {
    headers: { "X-Business-Id": businessId },
  });
  return data;
}
export async function updateProductNutrition(productId: string, request: UpdateProductNutritionRequest, businessId: string): Promise<void> {
  await apiClient.put(`/api/products/${productId}/nutrition`, request, {
    headers: { "X-Business-Id": businessId },
  });
}
export async function verifyProductNutrition(productId: string, businessId: string): Promise<void> {
  await apiClient.patch(`/api/products/${productId}/nutrition/verify`, {}, {
    headers: { "X-Business-Id": businessId },
  });
}
export async function importProductNutritionByBarcode(productId: string, barcode: string, businessId: string): Promise<void> {
  await apiClient.post(`/api/products/${productId}/nutrition/import`, { barcode }, {
    headers: { "X-Business-Id": businessId },
  });
}

// Customer health profile and nutrition
export interface CustomerHealthProfile {
  [key: string]: unknown;
}
export interface NutritionRecommendation {
  [key: string]: unknown;
}
export interface NutritionProductSearchCriteria {
  [key: string]: unknown;
}
export async function getCustomerHealthProfile(): Promise<CustomerHealthProfile> {
  const { data } = await apiClient.get<CustomerHealthProfile>("/api/customer/health-profile");
  return data;
}
export async function grantHealthProfileConsent(consentVersion: string): Promise<unknown> {
  const { data } = await apiClient.post("/api/customer/health-profile/consent", { consentVersion });
  return data;
}
export async function revokeHealthProfileConsent(): Promise<void> {
  await apiClient.delete("/api/customer/health-profile/consent");
}
export async function addCustomerAllergy(allergen: number | string): Promise<void> {
  await apiClient.post("/api/customer/health-profile/allergies", { allergen });
}
export async function removeCustomerAllergy(allergen: number): Promise<void> {
  await apiClient.delete(`/api/customer/health-profile/allergies/${allergen}`);
}
export async function setCustomerDietaryPreferences(preferences: Array<number | string>): Promise<void> {
  await apiClient.put("/api/customer/health-profile/dietary-preferences", { preferences });
}
export async function setCustomerNutritionGoals(goals: Array<number | string>): Promise<void> {
  await apiClient.put("/api/customer/health-profile/nutrition-goals", { goals });
}
export async function getNutritionRecommendations(take = 20): Promise<NutritionRecommendation[]> {
  const { data } = await apiClient.get<NutritionRecommendation[]>("/api/customer/nutrition/recommendations", { params: { take } });
  return data;
}
export async function analyzeProductNutrition(productId: string): Promise<unknown> {
  const { data } = await apiClient.get(`/api/customer/nutrition/products/${productId}/analysis`);
  return data;
}
export async function searchNutritionProducts(criteria: NutritionProductSearchCriteria): Promise<unknown> {
  const { data } = await apiClient.post("/api/customer/nutrition/products/search", criteria);
  return data;
}

// Notifications REST API (SignalR connection remains in notifications.connection.ts)
export interface NotificationItem {
  id: string;
  title?: string;
  message?: string;
  body?: string;
  isRead: boolean;
  createdAt: string;
  [key: string]: unknown;
}
export interface NotificationsResponse {
  items: NotificationItem[];
  unreadCount: number;
  page: number;
  pageSize: number;
  totalCount: number;
}
export async function getNotifications(page = 1, pageSize = 20): Promise<NotificationsResponse> {
  const { data } = await apiClient.get<NotificationsResponse>("/api/notifications", { params: { page, pageSize } });
  return data;
}
export async function getUnreadNotificationsCount(): Promise<number> {
  const { data } = await apiClient.get<number>("/api/notifications/unread-count");
  return data;
}
export async function markNotificationAsRead(notificationId: string): Promise<void> {
  await apiClient.patch(`/api/notifications/${notificationId}/read`);
}
export async function markAllNotificationsAsRead(): Promise<void> {
  await apiClient.patch("/api/notifications/read-all");
}

// Business branches, membership, permissions and ownership
export interface BusinessBranch {
  id: string;
  businessId?: string;
  name: string;
  address: string;
  city: string;
  district: string;
  phoneNumber: string;
  latitude: number | null;
  longitude: number | null;
  isMain: boolean;
  isActive: boolean;
  [key: string]: unknown;
}
export async function getBusinessBranches(businessId: string): Promise<BusinessBranch[]> {
  const { data } = await apiClient.get<BusinessBranch[]>(`/api/businesses/${businessId}/branches`);
  return data;
}
export async function createBusinessBranch(businessId: string, request: Record<string, unknown>): Promise<unknown> {
  const { data } = await apiClient.post(`/api/businesses/${businessId}/branches`, request);
  return data;
}
export async function updateBusinessBranch(businessId: string, branchId: string, request: Record<string, unknown>): Promise<void> {
  await apiClient.put(`/api/businesses/${businessId}/branches/${branchId}`, request);
}
export async function activateBusinessBranch(businessId: string, branchId: string): Promise<void> {
  await apiClient.put(`/api/businesses/${businessId}/branches/${branchId}/activate`);
}
export async function deactivateBusinessBranch(businessId: string, branchId: string): Promise<void> {
  await apiClient.put(`/api/businesses/${businessId}/branches/${branchId}/deactivate`);
}
export async function selectBusiness(businessId: string): Promise<void> {
  await apiClient.post(`/api/businesses/${businessId}/select`);
}
export async function transferBusinessOwnership(businessId: string, newOwnerId: string): Promise<unknown> {
  const { data } = await apiClient.put(`/api/businesses/${businessId}/transfer-ownership`, { newOwnerId });
  return data;
}
export async function setBusinessMemberPermission(businessId: string, userId: string, permission: string, isGranted: boolean): Promise<void> {
  await apiClient.put(`/api/businesses/${businessId}/members/${userId}/permissions`, { permission, isGranted });
}

// Administration
export async function approveBusiness(businessId: string): Promise<void> {
  await apiClient.post(`/api/admin/businesses/${businessId}/approve`);
}
export async function closeBusiness(businessId: string): Promise<void> {
  await apiClient.post(`/api/admin/businesses/${businessId}/close`);
}
export async function assignSellerRole(userId: string): Promise<void> {
  await apiClient.post(`/api/admin/users/${userId}/seller-role`);
}
export interface CreateSellerPlanRequest {
  code: string;
  name: string;
  price: number;
  currency?: string;
  durationDays: number;
  features?: string[];
}
export async function getSellerPlans(activeOnly = true): Promise<unknown> {
  const { data } = await apiClient.get("/api/admin/seller-plans", { params: { activeOnly } });
  return data;
}
export async function createSellerPlan(request: CreateSellerPlanRequest): Promise<{ id: string }> {
  const { data } = await apiClient.post<{ id: string }>("/api/admin/seller-plans", request);
  return data;
}
export async function updateSellerPlan(id: string, request: Omit<CreateSellerPlanRequest, "code" | "currency"> & { isActive: boolean }): Promise<void> {
  await apiClient.put(`/api/admin/seller-plans/${id}`, { id, ...request });
}
export async function getSellerPlanSubscriptions(): Promise<unknown> {
  const { data } = await apiClient.get("/api/admin/seller-plan-management/subscriptions");
  return data;
}
export async function getSellerPlanPayments(): Promise<unknown> {
  const { data } = await apiClient.get("/api/admin/seller-plan-management/payments");
  return data;
}

// Subscription lifecycle endpoints
export async function updateSubscription(subscriptionId: string, request: Record<string, unknown>): Promise<void> {
  await apiClient.put(`/api/subscriptions/${subscriptionId}`, request);
}
export async function skipSubscriptionDelivery(subscriptionId: string): Promise<void> {
  await apiClient.post(`/api/subscriptions/${subscriptionId}/skip`);
}
export async function generateSubscriptionOrder(subscriptionId: string): Promise<void> {
  await apiClient.post(`/api/subscriptions/${subscriptionId}/generate-order`);
}

// Customer order lifecycle
export async function markOrderAsPaid(orderId: string): Promise<void> {
  await apiClient.patch(`/api/orders/${orderId}/pay`);
}
export async function getOrderPaymentStatus(orderId: string): Promise<unknown> {
  const { data } = await apiClient.get(`/api/payments/orders/${orderId}`);
  return data;
}
export async function createOrderPayment(orderId: string, returnUrl: string): Promise<unknown> {
  const { data } = await apiClient.post(`/api/payments/orders/${orderId}`, { returnUrl });
  return data;
}
export async function createSubscriptionPayment(subscriptionId: string, returnUrl: string): Promise<unknown> {
  const { data } = await apiClient.post(`/api/payments/subscriptions/${subscriptionId}`, { returnUrl });
  return data;
}
export async function getSubscriptionCheckoutResult(token: string): Promise<unknown> {
  const { data } = await apiClient.get("/api/payments/subscriptions/checkout-result", { params: { token } });
  return data;
}

// Advanced seller analytics
export async function getAdvancedInventory(businessId: string, page = 1, pageSize = 20): Promise<unknown> {
  const { data } = await apiClient.get("/api/seller/inventory/advanced", { params: { businessId, page, pageSize } });
  return data;
}
export async function getAdvancedOrderAnalytics(businessId: string, fromUtc: string, toUtc: string): Promise<unknown> {
  const { data } = await apiClient.get("/api/seller/orders/advanced-analytics", { params: { businessId, fromUtc, toUtc } });
  return data;
}
export async function getMerchantAiInsights(branchId?: string, fromUtc?: string, toUtc?: string): Promise<unknown> {
  const { data } = await apiClient.get("/api/seller/ai/insights", { params: { branchId, fromUtc, toUtc } });
  return data;
}

// Recipes and weekly meal plans
export interface RecipeIngredientInput {
  productId?: string | null;
  name: string;
  quantity: number;
  unit: string;
  [key: string]: unknown;
}
export interface CreateRecipeRequest {
  name: string;
  servings: number;
  ingredients: RecipeIngredientInput[];
}
export interface WeeklyMealPlanEntry {
  [key: string]: unknown;
}
export async function createRecipe(request: CreateRecipeRequest): Promise<unknown> {
  const { data } = await apiClient.post("/api/nutrition/recipes", request);
  return data;
}
export async function getRecipe(recipeId: string): Promise<unknown> {
  const { data } = await apiClient.get(`/api/nutrition/recipes/${recipeId}`);
  return data;
}
export async function updateRecipe(recipeId: string, request: CreateRecipeRequest): Promise<unknown> {
  const { data } = await apiClient.put(`/api/nutrition/recipes/${recipeId}`, request);
  return data;
}
export async function deleteRecipe(recipeId: string): Promise<void> {
  await apiClient.delete(`/api/nutrition/recipes/${recipeId}`);
}
export async function createWeeklyMealPlan(weekStart: string, entries: WeeklyMealPlanEntry[]): Promise<unknown> {
  const { data } = await apiClient.post("/api/nutrition/recipes/plans", { weekStart, entries });
  return data;
}
export async function updateWeeklyMealPlan(planId: string, weekStart: string, entries: WeeklyMealPlanEntry[]): Promise<unknown> {
  const { data } = await apiClient.put(`/api/nutrition/recipes/plans/${planId}`, { weekStart, entries });
  return data;
}
export async function getWeeklyMealPlan(planId: string): Promise<unknown> {
  const { data } = await apiClient.get(`/api/nutrition/recipes/plans/${planId}`);
  return data;
}
export async function getWeeklyMealPlanShoppingList(planId: string, businessId?: string, branchId?: string): Promise<unknown> {
  const { data } = await apiClient.get(`/api/nutrition/recipes/plans/${planId}/shopping-list`, { params: { businessId, branchId } });
  return data;
}
