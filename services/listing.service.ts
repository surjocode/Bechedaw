
import { apiRequest } from "@/lib/api";

// ==========================================
// TYPES
// ==========================================

export type ListingCondition =
  | "new"
  | "like-new"
  | "used"
  | "refurbished";

export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";

export type ListingSort =
  | "newest"
  | "oldest"
  | "price-asc"
  | "price-desc"
  | "popular";

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface ListingFilters {
  search?: string;
  categoryId?: string;
  location?: string;
  condition?: ListingCondition;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: ListingSort;
}

export interface CreateListingData {
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
}

export type UpdateListingData = Partial<CreateListingData>;

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ListingPagination {
  totalListings: number;
  currentPage: number;
  totalPages: number;
  limit: number;
}

export interface PaginatedListingsResponse
  extends ApiResponse<Listing[]> {
  pagination: ListingPagination;
}

// ==========================================
// GET ALL LISTINGS
// ==========================================

export async function getAllListings(
  filters: ListingFilters = {}
): Promise<PaginatedListingsResponse> {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const query = params.toString();

  return apiRequest<PaginatedListingsResponse>(
    `/api/listings${query ? `?${query}` : ""}`
  );
}

// ==========================================
// GET FEATURED LISTINGS
// ==========================================

export async function getFeaturedListings(): Promise<
  ApiResponse<Listing[]>
> {
  return apiRequest<ApiResponse<Listing[]>>(
    "/api/listings/featured"
  );
}

// ==========================================
// GET SINGLE LISTING
// ==========================================

export async function getListingById(
  id: string
): Promise<ApiResponse<Listing>> {
  return apiRequest<ApiResponse<Listing>>(
    `/api/listings/${encodeURIComponent(id)}`
  );
}

// ==========================================
// GET MY LISTINGS
// ==========================================

export async function getMyListings(): Promise<
  ApiResponse<Listing[]>
> {
  return apiRequest<ApiResponse<Listing[]>>(
    "/api/listings/my",
    {
      requiresAuth: true,
    }
  );
}

// ==========================================
// CREATE LISTING
// ==========================================

export async function createListing(
  data: CreateListingData
): Promise<ApiResponse<Listing>> {
  return apiRequest<ApiResponse<Listing>>(
    "/api/listings",
    {
      method: "POST",
      requiresAuth: true,
      body: JSON.stringify(data),
    }
  );
}

// ==========================================
// UPDATE LISTING
// ==========================================

export async function updateListing(
  id: string,
  data: UpdateListingData
): Promise<ApiResponse<Listing>> {
  return apiRequest<ApiResponse<Listing>>(
    `/api/listings/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      requiresAuth: true,
      body: JSON.stringify(data),
    }
  );
}

// ==========================================
// DELETE LISTING
// ==========================================

export async function deleteListing(
  id: string
): Promise<ApiResponse<null>> {
  return apiRequest<ApiResponse<null>>(
    `/api/listings/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      requiresAuth: true,
    }
  );
}


interface ListingImageUploadResponse {
  success: boolean;
  message: string;
  data: {
    url: string;
  };
}

// ==========================================
// UPLOAD LISTING IMAGE
// ==========================================

export async function uploadListingImage(
  image: File
): Promise<string> {
  const formData = new FormData();

  formData.append("image", image);

  const response = await apiRequest<ListingImageUploadResponse>(
    "/api/upload",
    {
      method: "POST",
      requiresAuth: true,
      body: formData,
    }
  );

  if (!response.success || !response.data?.url) {
    throw new Error(response.message || "Image upload failed.");
  }

  return response.data.url;
}

