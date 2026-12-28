
"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getAllListings,
  getFeaturedListings,
  type Listing,
  type ListingFilters,
  type ListingPagination,
} from "@/services/listing.service";

// ==========================================
// ALL LISTINGS HOOK
// ==========================================

export function useListings(filters: ListingFilters = {}) {
  const search = filters.search ?? "";
  const categoryId = filters.categoryId ?? "";
  const location = filters.location ?? "";
  const condition = filters.condition;
  const minPrice = filters.minPrice;
  const maxPrice = filters.maxPrice;
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;
  const sort = filters.sort ?? "newest";

  const [listings, setListings] = useState<Listing[]>([]);
  const [pagination, setPagination] =
    useState<ListingPagination | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getAllListings({
        search,
        categoryId,
        location,
        condition,
        minPrice,
        maxPrice,
        page,
        limit,
        sort,
      });

      if (!result.success) {
        throw new Error(result.message || "Failed to fetch listings");
      }

      setListings(result.data);
      setPagination(result.pagination);
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to fetch listings"
      );
    } finally {
      setLoading(false);
    }
  }, [
    search,
    categoryId,
    location,
    condition,
    minPrice,
    maxPrice,
    page,
    limit,
    sort,
  ]);

  useEffect(() => {
    let isActive = true;

    void Promise.resolve().then(() => {
      if (isActive) {
        void fetchListings();
      }
    });

    return () => {
      isActive = false;
    };
  }, [fetchListings]);

  return {
    listings,
    pagination,
    loading,
    error,
    refetch: fetchListings,
  };
}

// ==========================================
// FEATURED LISTINGS HOOK
// FETCH MAXIMUM 6 FEATURED LISTINGS
// ==========================================

export function useFeaturedListings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFeaturedListings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getFeaturedListings();

      if (!result.success) {
        throw new Error(
          result.message || "Failed to fetch featured listings"
        );
      }

      setListings(result.data.slice(0, 6));
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to fetch featured listings"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    void Promise.resolve().then(() => {
      if (isActive) {
        void fetchFeaturedListings();
      }
    });

    return () => {
      isActive = false;
    };
  }, [fetchFeaturedListings]);

  return {
    listings,
    loading,
    error,
    refetch: fetchFeaturedListings,
  };
}
