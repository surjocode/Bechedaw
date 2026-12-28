import { apiRequest } from "@/lib/api";

// ==========================================
// API RESPONSE
// ==========================================

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ==========================================
// SELLER APPLICATION TYPES
// ==========================================

export type SellerApplicationStatus =
  | "pending"
  | "approved"
  | "rejected";

export interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerApplicationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  user?: {
    name?: string;
    email?: string;
    phone?: string;
    image?: string;
  };
}

// ==========================================
// GET ALL SELLER APPLICATIONS
// ==========================================

export const getAllSellerApplications = async (
  status?: SellerApplicationStatus
): Promise<ApiResponse<SellerApplication[]>> => {
  const query = status ? `?status=${status}` : "";

  return apiRequest<ApiResponse<SellerApplication[]>>(
    `/api/admin/seller-applications${query}`,
    {
      requiresAuth: true,
    }
  );
};

// ==========================================
// APPROVE SELLER APPLICATION
// ==========================================

export const approveSellerApplication = async (
  id: string
): Promise<ApiResponse<null>> => {
  return apiRequest<ApiResponse<null>>(
    `/api/admin/seller-applications/${id}/approve`,
    {
      method: "PATCH",
      requiresAuth: true,
    }
  );
};

// ==========================================
// REJECT SELLER APPLICATION
// ==========================================

export const rejectSellerApplication = async (
  id: string
): Promise<ApiResponse<null>> => {
  return apiRequest<ApiResponse<null>>(
    `/api/admin/seller-applications/${id}/reject`,
    {
      method: "PATCH",
      requiresAuth: true,
    }
  );
};
