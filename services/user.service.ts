
import { apiRequest } from "@/lib/api";

export type UserRole = "user" | "seller" | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  phone?: string;
  address?: string;
  sellerStatus?: "pending" | "approved" | "rejected";
  businessName?: string;
  isBanned?: boolean;
  createdAt?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const getAllUsers = async (): Promise<ApiResponse<User[]>> => {
  return apiRequest<ApiResponse<User[]>>("/api/admin/users", {
    requiresAuth: true,
  });
};
