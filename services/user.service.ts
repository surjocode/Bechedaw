
import { apiRequest } from "@/lib/api";

// ==========================================
// TYPES
// ==========================================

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
  updatedAt?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ProfileUpdateInput {
  name?: string;
  phone?: string;
  address?: string;
  image?: string;
}

export interface SellerApplicationInput {
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
}

export interface SellerApplicationResponse {
  applicationId: string;
  status: "pending";
}

// ==========================================
// GET MY PROFILE
// ==========================================

export const getMyProfile = async (): Promise<ApiResponse<User>> => {
  return apiRequest<ApiResponse<User>>("/api/users", {
    requiresAuth: true,
  });
};

// ==========================================
// UPDATE MY PROFILE
// ==========================================

export const updateMyProfile = async (
  profileData: ProfileUpdateInput
): Promise<ApiResponse<User>> => {
  return apiRequest<ApiResponse<User>>("/api/users", {
    method: "PATCH",
    body: JSON.stringify(profileData),
    requiresAuth: true,
  });
};

// ==========================================
// GET ALL USERS
// ==========================================

export const getAllUsers = async (): Promise<ApiResponse<User[]>> => {
  return apiRequest<ApiResponse<User[]>>("/api/admin/users", {
    requiresAuth: true,
  });
};

// ==========================================
// SUBMIT SELLER APPLICATION
// ==========================================

export const submitSellerApplication = async (
  applicationData: SellerApplicationInput
): Promise<ApiResponse<SellerApplicationResponse>> => {
  return apiRequest<ApiResponse<SellerApplicationResponse>>(
    "/api/users/seller-application",
    {
      method: "POST",
      body: JSON.stringify(applicationData),
      requiresAuth: true,
    }
  );
};
