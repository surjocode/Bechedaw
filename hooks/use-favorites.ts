
"use client";

import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/hooks/use-auth";

import {
  getMyFavorites,
  addFavorite,
  removeFavorite,
} from "@/services/favorite.service";

import type { Listing } from "@/services/listing.service";

export function useFavorites() {
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [favorites, setFavorites] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // FETCH WISHLIST
  const fetchFavorites = useCallback(async () => {
    if (authLoading) {
      setLoading(true);
      return;
    }

    if (!isAuthenticated) {
      setFavorites([]);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result = await getMyFavorites();

      if (!result.success) {
        throw new Error(result.message || "Failed to load wishlist.");
      }

      setFavorites(result.data ?? []);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch wishlist.";

      setError(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading]);

  // LOAD WISHLIST WHEN AUTH CHANGES
  useEffect(() => {
    let isActive = true;

    void Promise.resolve().then(() => {
      if (isActive) {
        void fetchFavorites().catch(() => {
          // Error is already handled inside fetchFavorites.
        });
      }
    });

    return () => {
      isActive = false;
    };
  }, [fetchFavorites]);

  // ADD TO WISHLIST
  const addToFavorites = async (listingId: string) => {
    if (!isAuthenticated) {
      throw new Error("Please login to add listings to your wishlist.");
    }

    try {
      setError(null);

      const result = await addFavorite(listingId);

      if (!result.success) {
        throw new Error(result.message || "Failed to add listing.");
      }

      await fetchFavorites();

      return result;
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to add listing.";

      setError(message);
      throw error;
    }
  };

  // REMOVE FROM WISHLIST
  const removeFromFavorites = async (listingId: string) => {
    if (!isAuthenticated) {
      throw new Error("Please login to remove listings from your wishlist.");
    }

    try {
      setError(null);

      const result = await removeFavorite(listingId);

      if (!result.success) {
        throw new Error(result.message || "Failed to remove listing.");
      }

      await fetchFavorites();

      return result;
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to remove listing.";

      setError(message);
      throw error;
    }
  };

  return {
    favorites,
    loading,
    error,
    addToFavorites,
    removeFromFavorites,
    refetch: fetchFavorites,
  };
}
