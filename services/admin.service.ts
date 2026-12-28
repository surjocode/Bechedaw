
import { apiRequest } from "@/lib/api";
import type { User } from "@/services/user.service";
import type { Listing } from "@/services/listing.service";

// ==========================================
// API RESPONSE
// ==========================================

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ==========================================
// ADMIN STATISTICS
// ==========================================

export interface AdminStats {
  [key: string]: unknown;
}

// ==========================================
// ADMIN RENTAL TYPES (LEGACY)
// ==========================================

export type AdminRentalType = "daily" | "weekly" | "monthly";

export type AdminBookingStatus =
  | "pending_payment"
  | "confirmed"
  | "completed"
  | "cancelled";

export type AdminPaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export interface AdminRental {
  _id: string;
  equipmentId: string;
  equipmentName: string;
  customerEmail: string;
  ownerEmail: string;
  startDate: string;
  endDate: string;
  rentalType: AdminRentalType;
  rentalDays: number;
  periodCount: number;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  phone: string;
  address: string;
  notes: string;
  paymentStatus: AdminPaymentStatus;
  bookingStatus: AdminBookingStatus;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// ADMIN LISTING TYPES
// ==========================================

export type AdminListingUpdateData = Partial<
  Pick<
    Listing,
    | "title"
    | "description"
    | "images"
    | "price"
    | "categoryId"
    | "condition"
    | "location"
    | "isFeatured"
  >
>;

// ==========================================
// GET ALL USERS
// ==========================================

export const getAllUsers = async (): Promise<ApiResponse<User[]>> => {
  return apiRequest<ApiResponse<User[]>>("/api/admin/users", {
    requiresAuth: true,
  });
};

// ==========================================
// ==========================================
// UPDATE USER ROLE
// ==========================================

export const updateUserRole = async (
  id: string,
  role: User["role"]
): Promise<ApiResponse<null>> => {
  return apiRequest<ApiResponse<null>>(`/api/admin/users/${id}/role`, {
    method: "PATCH",
    requiresAuth: true,
    body: JSON.stringify({ role }),
  });
};

// ==========================================
// GET ALL ADMIN LISTINGS
// ==========================================

export const getAllAdminListings = async (): Promise<
  ApiResponse<Listing[]>
> => {
  return apiRequest<ApiResponse<Listing[]>>("/api/admin/listings", {
    requiresAuth: true,
  });
};

// ==========================================
// UPDATE LISTING STATUS
// ==========================================

export const updateAdminListingStatus = async (
  id: string,
  status: Listing["status"]
): Promise<ApiResponse<Listing>> => {
  return apiRequest<ApiResponse<Listing>>(
    `/api/admin/listings/${id}/status`,
    {
      method: "PATCH",
      requiresAuth: true,
      body: JSON.stringify({ status }),
    }
  );
};

// ==========================================
// UPDATE ADMIN LISTING
// ==========================================

export const updateAdminListing = async (
  id: string,
  listingData: AdminListingUpdateData
): Promise<ApiResponse<Listing>> => {
  return apiRequest<ApiResponse<Listing>>(
    `/api/admin/listings/${id}`,
    {
      method: "PATCH",
      requiresAuth: true,
      body: JSON.stringify(listingData),
    }
  );
};

// ==========================================
// DELETE ADMIN LISTING
// ==========================================

export const deleteAdminListing = async (
  id: string
): Promise<ApiResponse<null>> => {
  return apiRequest<ApiResponse<null>>(
    `/api/admin/listings/${id}`,
    {
      method: "DELETE",
      requiresAuth: true,
    }
  );
};

// ==========================================
// GET ADMIN DASHBOARD STATISTICS
// ==========================================

export const getAdminStats = async (): Promise<
  ApiResponse<AdminStats>
> => {
  return apiRequest<ApiResponse<AdminStats>>("/api/admin/stats", {
    requiresAuth: true,
  });
};

// ==========================================
// GET ALL ADMIN RENTALS (LEGACY)
// ==========================================

export const getAllAdminRentals = async (): Promise<
  ApiResponse<AdminRental[]>
> => {
  return apiRequest<ApiResponse<AdminRental[]>>(
    "/api/rentals/admin",
    {
      requiresAuth: true,
    }
  );
};
