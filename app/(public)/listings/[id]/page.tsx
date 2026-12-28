
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  UserRound,
  CalendarDays,
  Eye,
  Heart,
  AlertCircle,
} from "lucide-react";

import {
  getListingById,
  type Listing,
} from "@/services/listing.service";

import {
  getMyFavorites,
  addFavorite,
  removeFavorite,
} from "@/services/favorite.service";

import { useAuth } from "@/hooks/use-auth";

function formatCondition(condition: Listing["condition"]): string {
  const labels: Record<Listing["condition"], string> = {
    new: "Brand New",
    "like-new": "Like New",
    used: "Used",
    refurbished: "Refurbished",
  };

  return labels[condition];
}

function formatDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { isAuthenticated } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  // Fetch listing details
  useEffect(() => {
    let isActive = true;

    const fetchListing = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getListingById(id);

        if (!result.success) {
          throw new Error(result.message);
        }

        if (isActive) {
          setListing(result.data);
        }
      } catch (err: unknown) {
        if (isActive) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load listing details."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    if (id) {
      void Promise.resolve().then(() => {
        if (isActive) {
          void fetchListing();
        }
      });
    }

    return () => {
      isActive = false;
    };
  }, [id]);

 // Check wishlist status
useEffect(() => {
  let isActive = true;

  void Promise.resolve().then(async () => {
    if (!isActive) return;

    if (!isAuthenticated || !id) {
      setIsFavorite(false);
      return;
    }

    try {
      const result = await getMyFavorites();

      if (isActive && result.success && result.data) {
        setIsFavorite(
          result.data.some((item) => item._id === id)
        );
      }
    } catch {
      // Wishlist status is optional.
    }
  });

  return () => {
    isActive = false;
  };
}, [id, isAuthenticated]);

  // Toggle wishlist
  const handleFavorite = async () => {
    if (!isAuthenticated) {
      setFavoriteError("Please login to use your wishlist.");
      return;
    }

    if (!listing || favoriteLoading) return;

    try {
      setFavoriteLoading(true);
      setFavoriteError(null);

      if (isFavorite) {
        await removeFavorite(listing._id);
        setIsFavorite(false);
      } else {
        await addFavorite(listing._id);
        setIsFavorite(true);
      }
    } catch (err: unknown) {
      setFavoriteError(
        err instanceof Error
          ? err.message
          : "Unable to update your wishlist."
      );
    } finally {
      setFavoriteLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#faf7f2] px-5 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <Link
          href="/all-equipment"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#806b5e] transition hover:text-orange-600"
        >
          <ArrowLeft size={18} />
          Back to Listings
        </Link>

        {loading && (
          <div className="flex min-h-96 items-center justify-center">
            <div className="text-center">
              <RefreshCw
                size={36}
                className="mx-auto animate-spin text-orange-600"
              />
              <p className="mt-4 text-sm text-[#806b5e]">
                Loading listing details...
              </p>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-200 bg-white px-5 py-16 text-center">
            <AlertCircle
              size={48}
              className="mx-auto text-red-400"
            />

            <h2 className="mt-5 text-xl font-bold text-[#442719]">
              Unable to Load Listing
            </h2>

            <p className="mt-3 text-sm text-red-600">
              {error}
            </p>

            <Link
              href="/all-equipment"
              className="mt-6 inline-flex rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
            >
              Browse Listings
            </Link>
          </div>
        )}

        {!loading && !error && listing && (
          <div className="grid gap-8 lg:grid-cols-2">

            {/* Listing Image */}
            <div className="relative flex min-h-80 items-center justify-center overflow-hidden rounded-3xl border border-[#eee5dc] bg-white shadow-sm lg:min-h-[500px]">
              {listing.images.length > 0 ? (
                <Image
                  src={listing.images[0]}
                  alt={listing.title}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <Package
                  size={80}
                  className="text-orange-500"
                />
              )}
            </div>

            {/* Listing Information */}
            <div className="rounded-3xl border border-[#eee5dc] bg-white p-6 shadow-sm sm:p-8">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-orange-100 px-4 py-2 text-xs font-semibold capitalize text-orange-700">
                  {formatCondition(listing.condition)}
                </span>

                <span className="flex items-center gap-2 text-sm text-[#806b5e]">
                  <Eye size={17} />
                  {listing.views} views
                </span>
              </div>

              <h1 className="mt-6 text-3xl font-bold text-[#442719] sm:text-4xl">
                {listing.title}
              </h1>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#806b5e]">
                {listing.description}
              </p>

              {/* Price */}
              <div className="mt-7 rounded-2xl bg-[#faf7f2] p-5">
                <p className="text-sm text-[#806b5e]">
                  Selling Price
                </p>

                <p className="mt-2 text-3xl font-bold text-orange-600">
                  ৳{listing.price.toLocaleString("en-BD")}
                </p>

                <p className="mt-1 text-xs text-[#806b5e]">
                  Negotiable price can be discussed with the seller.
                </p>
              </div>

              {/* Listing Information */}
              <div className="mt-7 space-y-5">

                <div className="flex items-center gap-3">
                  <MapPin
                    size={20}
                    className="shrink-0 text-orange-600"
                  />
                  <span className="text-sm text-[#665348]">
                    {listing.location}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <UserRound
                    size={20}
                    className="shrink-0 text-orange-600"
                  />
                  <span className="break-all text-sm text-[#665348]">
                    Seller ID: {listing.sellerId}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays
                    size={20}
                    className="shrink-0 text-orange-600"
                  />
                  <span className="text-sm text-[#665348]">
                    Listed on {formatDate(listing.createdAt)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <ShieldCheck
                    size={20}
                    className="shrink-0 text-orange-600"
                  />
                  <span className="text-sm capitalize text-[#665348]">
                    Listing status: {listing.status}
                  </span>
                </div>
              </div>

              {/* Availability */}
              <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-center gap-3">
                  <ShieldCheck
                    size={22}
                    className="shrink-0 text-emerald-600"
                  />

                  <div>
                    <h2 className="font-semibold text-emerald-800">
                      Available for Purchase
                    </h2>

                    <p className="mt-1 text-sm text-emerald-700">
                      This listing is currently available on Bechedaw.
                    </p>
                  </div>
                </div>
              </div>

              {/* Wishlist */}
              <div className="mt-8 border-t border-[#eee5dc] pt-8">

                {favoriteError && (
                  <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {favoriteError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    void handleFavorite();
                  }}
                  disabled={favoriteLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-orange-300 bg-white px-6 py-4 font-semibold text-orange-600 transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {favoriteLoading ? (
                    <RefreshCw
                      size={19}
                      className="animate-spin"
                    />
                  ) : (
                    <Heart
                      size={19}
                      fill={isFavorite ? "currentColor" : "none"}
                    />
                  )}

                  {favoriteLoading
                    ? "Updating Wishlist..."
                    : isFavorite
                      ? "Remove from Wishlist"
                      : "Add to Wishlist"}
                </button>
              </div>

              {/* Explore More */}
              <Link
                href="/all-equipment"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-4 font-semibold text-white transition hover:bg-orange-700"
              >
                <ArrowLeft size={18} />
                Browse More Listings
              </Link>

            </div>
          </div>
        )}
      </div>
    </main>
  );
}
