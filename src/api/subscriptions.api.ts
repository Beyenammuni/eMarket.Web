import { apiClient } from "./client";

export interface SubscriptionItem {
  productId: string;
  productName: string;
  quantity: number;
}

export interface SubscriptionDeliveryAddress {
  fullName: string;
  phoneNumber: string;
  addressLine: string;
  city: string;
  district: string;
  postalCode: string;
  neighborhood: string;
  street: string;
  buildingNumber: string;
  apartmentNumber: string;
  latitude: number;
  longitude: number;
}

export interface BusinessSubscription {
  id: string;
  businessId: string;
  userId: string;
  deliveryDay: number;
  nextDeliveryDate: string;
  status: string;
  lastGeneratedOrderId: string | null;
  customerName: string;
  customerUsername: string;
  deliveryAddress: SubscriptionDeliveryAddress;
  items: SubscriptionItem[];
}

export async function getBusinessSubscriptions(
  businessId: string
): Promise<BusinessSubscription[]> {
  const response = await apiClient.get<
    BusinessSubscription[]
  >(`/api/subscriptions/business/${businessId}`);

  return response.data;
}
export async function cancelSubscription(
  subscriptionId: string
): Promise<void> {
  await apiClient.post(
    `/api/subscriptions/${subscriptionId}/cancel`
  );
}
export async function skipSubscription(
  subscriptionId: string
): Promise<void> {
  await apiClient.post(
    `/api/subscriptions/${subscriptionId}/skip`
  );
}

export interface CreateSubscriptionPaymentResponse {
  paymentId: string;
  subscriptionId: string;
  amount: number;
  currency: string;
  paymentUrl: string;
}

export async function createSubscriptionPayment(
  subscriptionId: string,
  returnUrl: string
): Promise<CreateSubscriptionPaymentResponse> {
  const response =
    await apiClient.post<CreateSubscriptionPaymentResponse>(
      `/api/payments/subscriptions/${subscriptionId}`,
      {
        returnUrl,
      }
    );

  return response.data;
}

export interface CreateSubscriptionRequest {
  businessId: string;
  deliveryDay: number;
  firstDeliveryDate: string;
  fullName: string;
  phoneNumber: string;
  addressLine: string;
  city: string;
  district: string;
  postalCode: string;
  neighborhood: string;
  street: string;
  buildingNumber: string;
  apartmentNumber: string;
 latitude: number | null;
longitude: number | null;
  items: {
    productId: string;
    quantity: number;
  }[];
}

export async function createSubscription(
  data: CreateSubscriptionRequest
): Promise<CreateSubscriptionResponse> {
  const response = await apiClient.post<CreateSubscriptionResponse>(
    "/api/subscriptions",
    data
  );

  return response.data;
}
export interface CreateSubscriptionResponse {
  id: string;
  businessId: string;
  deliveryDay: number;
  nextDeliveryDate: string;
  status: string;
  weeklyProductAmount: number;
  weeklyShippingAmount: number;
  weeklyTotalAmount: number;
  monthlyAmount: number;
}
export interface SubscriptionCheckoutResult {
  isSuccess: boolean;
  subscriptionReferenceCode: string | null;
  pricingPlanReferenceCode: string | null;
  customerReferenceCode: string | null;
  subscriptionStatus: string | null;
  error: string | null;
}

export async function getSubscriptionCheckoutResult(
  token: string
): Promise<SubscriptionCheckoutResult> {
  const response =
    await apiClient.get<SubscriptionCheckoutResult>(
      `/api/payments/subscriptions/checkout-result?token=${encodeURIComponent(token)}`
    );

  return response.data;
}
export interface SubscriptionDetails {
  id: string;
  businessId: string;
  deliveryDay: number;
  nextDeliveryDate: string;
  status: string;
  weeklyProductAmount: number;
  weeklyShippingAmount: number;
  weeklyTotalAmount: number;
  monthlyAmount: number;
  items: {
    productId: string;
    quantity: number;
  }[];
}

export async function getSubscriptionById(
  subscriptionId: string
): Promise<SubscriptionDetails> {
  const response =
    await apiClient.get<SubscriptionDetails>(
      `/api/subscriptions/${subscriptionId}`
    );

  return response.data;
}
export async function getMySubscriptions(): Promise<
  SubscriptionDetails[]
> {
  const response = await apiClient.get<
    SubscriptionDetails[]
  >("/api/subscriptions");

  return response.data;
}
export interface SkipBusinessSubscriptionResponse {
  subscriptionId: string;
  nextDeliveryDate: string;
}

export async function skipBusinessSubscription(
  businessId: string,
  subscriptionId: string
): Promise<SkipBusinessSubscriptionResponse> {
  const response = await apiClient.post<SkipBusinessSubscriptionResponse>(
    `/api/subscriptions/business/${businessId}/${subscriptionId}/skip`
  );
  return response.data;
}

export async function cancelBusinessSubscription(
  businessId: string,
  subscriptionId: string
): Promise<void> {
  await apiClient.post(
    `/api/subscriptions/business/${businessId}/${subscriptionId}/cancel`
  );
}
