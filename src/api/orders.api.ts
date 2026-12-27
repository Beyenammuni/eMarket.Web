import { apiClient } from "./client";

export interface Order {
  id: string;
  status: string;
  createdAt: string;
  totalAmount: number;
  totalItems: number;
  checkoutId?: string;
  storeCount?: number;
}

export async function getOrders(
  businessId: string
): Promise<Order[]> {
  const response = await apiClient.get<Order[]>(
    `/api/orders/business/${businessId}`
  );

  return response.data;
}
export interface OrderItem {
  productId: string;
  productName: string;
  unitPrice: number;
  currency: string;
  quantity: number;
  totalPrice: number;
}
export interface DeliveryAddress {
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

export interface OrderDetails {
  id: string;
  userId: string;
  status: string;
  createdAt: string;
  updatedAt: string | null;
  totalAmount: number;
  customerName: string;
customerUsername: string;
  deliveryAddress: DeliveryAddress;
  items: OrderItem[];
}

export async function getBusinessOrder(
  businessId: string,
  orderId: string
): Promise<OrderDetails> {
  const response = await apiClient.get<OrderDetails>(
    `/api/orders/business/${businessId}/${orderId}`
  );

  return response.data;
}
export async function startProcessing(
  businessId: string,
  orderId: string
): Promise<void> {
  await apiClient.patch(
    `/api/orders/${orderId}/processing`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}
export async function shipOrder(
  businessId: string,
  orderId: string
): Promise<void> {
  await apiClient.patch(
    `/api/orders/${orderId}/ship`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}
export async function deliverOrder(
  businessId: string,
  orderId: string
): Promise<void> {
  await apiClient.patch(
    `/api/orders/${orderId}/deliver`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}
export async function cancelOrder(
  businessId: string,
  orderId: string
): Promise<void> {
  await apiClient.patch(
    `/api/orders/${orderId}/cancel`,
    {},
    {
      headers: {
        "X-Business-Id": businessId,
      },
    }
  );
}
export interface CreateOrderRequest {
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
}

export interface CreateOrderSubOrderResponse {
  id: string;
  businessId: string;
  totalAmount: number;
  shippingFee: number;
  totalItems: number;
  status: string;
}

export interface CreateOrderResponse {
  id: string;
  totalAmount: number;
  shippingFee: number;
  status: string;
  totalItems: number;
  checkoutId: string;
  orders: CreateOrderSubOrderResponse[];
}

export async function createOrder(
  data: CreateOrderRequest
): Promise<CreateOrderResponse> {
  const response = await apiClient.post<CreateOrderResponse>(
    "/api/orders",
    data
  );

  return response.data;
}
export interface CreateOrderPaymentResponse {
  paymentId: string;
  orderId: string;
  amount: number;
  currency: string;
  paymentUrl: string;
}

export async function createOrderPayment(
  orderId: string,
  returnUrl: string
): Promise<CreateOrderPaymentResponse> {
  const response =
    await apiClient.post<CreateOrderPaymentResponse>(
      `/api/payments/orders/${orderId}`,
      {
        returnUrl,
      }
    );

  return response.data;
}
export async function getMyOrders(): Promise<Order[]> {
  const response = await apiClient.get<Order[]>("/api/orders/");
  return response.data;
}

export async function cancelMyOrder(orderId: string): Promise<void> {
  await apiClient.patch(`/api/orders/customer/${orderId}/cancel`, {});
}
export interface OrderPaymentStatusResponse {
  orderId: string;
  paymentStatus: string;
  orderStatus: string;
}

export async function getOrderPaymentStatus(
  orderId: string
): Promise<OrderPaymentStatusResponse> {
  const response = await apiClient.get<OrderPaymentStatusResponse>(
    `/api/payments/orders/${orderId}`
  );

  return response.data;
}