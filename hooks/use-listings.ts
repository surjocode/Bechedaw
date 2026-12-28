
"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getAllListings,
  getFeaturedListings,
  type Listing,
  type ListingFilters,
  type ListingPagination,
} from "@/services/listing.service";

export function useListings(filters: ListingFilters = {}) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [pagination, setPagination] = useState<ListingPagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getAllListings(filters);

      if (!result.success) {
        throw new Error(result.message);
      }

      setListings(result.data);
      setPagination(result.pagination);
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to fetch listings."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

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
        throw new Error(result.message);
      }

      setListings(result.data.slice(0, 6));
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to fetch featured listings."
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
