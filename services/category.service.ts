
import { apiRequest } from "@/lib/api";

// ==========================================
// TYPES
// ==========================================

export interface Category {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ==========================================
// GET ALL ACTIVE CATEGORIES
// ==========================================

export const getAllCategories = async (): Promise<
  ApiResponse<Category[]>
> => {
  return apiRequest<ApiResponse<Category[]>>("/api/categories");
};
