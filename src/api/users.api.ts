import { apiClient } from "./client";

export interface User {
  id: string;
  fullName: string;
  email: string;
  username: string;
}

export async function getUsers(): Promise<User[]> {
  const response = await apiClient.get<User[]>("/api/users");

  return response.data;
}

export async function getUser(userId: string): Promise<User> {
  const response = await apiClient.get<User>(
    `/api/users/${userId}`
  );

  return response.data;
}
export interface UserAddress {
  id: string;
  title: string;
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
  isDefault: boolean;
}

export async function getUserAddresses(): Promise<UserAddress[]> {
  const response = await apiClient.get<UserAddress[]>(
    "/api/users/addresses"
  );

  return response.data;
}

export interface CreateUserAddressRequest {
  title: string;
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
  isDefault: boolean;
}

export async function createUserAddress(
  data: CreateUserAddressRequest
): Promise<void> {
  await apiClient.post("/api/users/addresses", data);
}