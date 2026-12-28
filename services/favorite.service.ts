
import { apiRequest } from "@/lib/api";
import type { Listing } from "@/services/listing.service";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

interface WishlistApiItem {
  _id: string;
  userId: string;
  listingId: string;
  createdAt: string;
  listing: Listing;
}

interface WishlistListResponse {
  success: boolean;
  message: string;
  data: WishlistApiItem[];
}

interface WishlistCreateResponse {
  _id: string;
  userId: string;
  listingId: string;
  createdAt: string;
}

// Get logged-in user's wishlist
export const getMyFavorites = async (): Promise<
  ApiResponse<Listing[]>
> => {
  const response = await apiRequest<WishlistListResponse>(
    "/api/favorites",
    {
      requiresAuth: true,
    }
  );

  if (!response.success) {
    throw new Error(response.message || "Failed to load wishlist.");
  }

  const listings = response.data
    .filter((item) => item.listing)
    .map((item) => item.listing);

  return {
    success: true,
    message: response.message,
    data: listings,
  };
};

// Add listing to wishlist
export const addFavorite = async (
  listingId: string
): Promise<ApiResponse<WishlistCreateResponse>> => {
  return apiRequest<ApiResponse<WishlistCreateResponse>>(
    "/api/favorites",
    {
      method: "POST",
      requiresAuth: true,
      body: JSON.stringify({ listingId }),
    }
  );
};

// Remove listing from wishlist
export const removeFavorite = async (
  listingId: string
): Promise<ApiResponse<null>> => {
  return apiRequest<ApiResponse<null>>(
    `/api/favorites/${listingId}`,
    {
      method: "DELETE",
      requiresAuth: true,
    }
  );
};
