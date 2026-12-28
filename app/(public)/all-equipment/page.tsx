
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Heart,
  MapPin,
  Package,
  Loader2,
  AlertCircle,
  RefreshCw,
  SlidersHorizontal,
  ArrowRight,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useListings } from "@/hooks/use-listings";
import { useFavorites } from "@/hooks/use-favorites";
import type {
  ListingCondition,
  ListingSort,
} from "@/services/listing.service";

const PAGE_SIZE = 9;

export default function AllEquipmentPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [location, setLocation] = useState("");
  const [debouncedLocation, setDebouncedLocation] = useState("");
  const [condition, setCondition] = useState<ListingCondition | "">("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<ListingSort>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [updatingFavoriteId, setUpdatingFavoriteId] = useState<string | null>(
    null
  );

  const {
    favorites,
    addToFavorites,
    removeFromFavorites,
  } = useFavorites();

  const favoriteIds = useMemo(
    () => new Set(favorites.map((item) => item._id)),
    [favorites]
  );

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setCurrentPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Debounce location
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedLocation(location.trim());
      setCurrentPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [location]);

  const parsedMinPrice = minPrice.trim() ? Number(minPrice) : undefined;
  const parsedMaxPrice = maxPrice.trim() ? Number(maxPrice) : undefined;

  const invalidPrice =
    (parsedMinPrice !== undefined &&
      (!Number.isFinite(parsedMinPrice) || parsedMinPrice < 0)) ||
    (parsedMaxPrice !== undefined &&
      (!Number.isFinite(parsedMaxPrice) || parsedMaxPrice < 0)) ||
    (parsedMinPrice !== undefined &&
      parsedMaxPrice !== undefined &&
      parsedMinPrice > parsedMaxPrice);

  const filters = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      location: debouncedLocation || undefined,
      condition: condition || undefined,
      minPrice: invalidPrice ? undefined : parsedMinPrice,
      maxPrice: invalidPrice ? undefined : parsedMaxPrice,
      page: currentPage,
      limit: PAGE_SIZE,
      sort,
    }),
    [
      debouncedSearch,
      debouncedLocation,
      condition,
      invalidPrice,
      parsedMinPrice,
      parsedMaxPrice,
      currentPage,
      sort,
    ]
  );

  const {
    listings,
    pagination,
    loading,
    error,
    refetch,
  } = useListings(filters);

  const handleFavoriteToggle = async (listingId: string) => {
    try {
      setUpdatingFavoriteId(listingId);

      if (favoriteIds.has(listingId)) {
        await removeFromFavorites(listingId);
        toast.success("Removed from wishlist.");
      } else {
        await addToFavorites(listingId);
        toast.success("Added to wishlist.");
      }
    } catch (error: unknown) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update wishlist."
      );
    } finally {
      setUpdatingFavoriteId(null);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setLocation("");
    setDebouncedLocation("");
    setCondition("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setCurrentPage(1);
  };

  const totalPages = pagination?.totalPages ?? 0;
  const totalListings = pagination?.totalListings ?? 0;

  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          Bechedaw Marketplace
        </p>

        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
          Browse Pre-Owned Listings
        </h1>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Discover quality pre-owned products at great prices. Find what you
          need and connect with sellers.
        </p>
      </section>

      {/* Search */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-border px-4 py-3">
            <Search size={19} className="shrink-0 text-muted-foreground" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={17} className="text-muted-foreground" />
              </button>
            )}
          </div>

          <div className="flex flex-1 items-center gap-3 rounded-xl border border-border px-4 py-3">
            <MapPin size={19} className="shrink-0 text-muted-foreground" />

            <input
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Search by location..."
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((previous) => !previous)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground hover:bg-secondary lg:hidden"
          >
            <SlidersHorizontal size={18} />
            Filters
          </button>
        </div>
      </section>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_1fr]">
        {/* Filters */}
        <aside
          className={`${mobileFiltersOpen ? "block" : "hidden"} h-fit rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-24 lg:block`}
        >
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-bold text-foreground">Filters</h2>

            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Clear all
            </button>
          </div>

          {/* Condition */}
          <div className="mb-6 space-y-3">
            <label
              htmlFor="condition"
              className="text-sm font-semibold text-foreground"
            >
              Product Condition
            </label>

            <select
              id="condition"
              value={condition}
              onChange={(event) => {
                setCondition(event.target.value as ListingCondition | "");
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm text-foreground outline-none focus:border-primary"
            >
              <option value="">All Conditions</option>
              <option value="new">New</option>
              <option value="like-new">Like New</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </select>
          </div>

          {/* Price Range */}
          <div className="mb-6 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Price Range (৳)
            </h3>

            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(event) => {
                setMinPrice(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Minimum price"
              className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm text-foreground outline-none focus:border-primary"
            />

            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(event) => {
                setMaxPrice(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Maximum price"
              className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm text-foreground outline-none focus:border-primary"
            />

            {invalidPrice && (
              <p className="text-xs text-destructive">
                Please enter a valid price range.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground lg:hidden"
          >
            Apply Filters
          </button>
        </aside>

        {/* Listings */}
        <section className="min-w-0 space-y-6">
          {/* Results Toolbar */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Marketplace Listings
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {loading
                  ? "Loading listings..."
                  : `${totalListings} listings found`}
              </p>
            </div>

            <select
              aria-label="Sort listings"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as ListingSort);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-border bg-card">
              <Loader2
                size={36}
                className="animate-spin text-primary"
              />
              <p className="mt-4 text-sm text-muted-foreground">
                Loading marketplace listings...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-2xl border border-border bg-card p-10 text-center">
              <AlertCircle
                size={38}
                className="mx-auto text-destructive"
              />

              <h3 className="mt-4 font-bold text-foreground">
                Failed to load listings
              </h3>

              <p className="mt-2 text-sm text-muted-foreground">
                {error}
              </p>

              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                <RefreshCw size={17} />
                Try Again
              </button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && listings.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-16 text-center">
              <Package
                size={42}
                className="mx-auto text-muted-foreground"
              />

              <h3 className="mt-4 text-lg font-bold text-foreground">
                No Listings Found
              </h3>

              <p className="mt-2 text-sm text-muted-foreground">
                Try changing your search or filters.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Listing Cards */}
          {!loading && !error && listings.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => {
                const isFavorite = favoriteIds.has(listing._id);
                const imageUrl = listing.images[0];

                return (
                  <article
                    key={listing._id}
                    className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative h-56 overflow-hidden bg-secondary">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={listing.title}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                          <Package size={42} />
                          <span className="text-sm">
                            Image not available
                          </span>
                        </div>
                      )}

                      <span className="absolute left-3 top-3 rounded-full bg-background px-3 py-1.5 text-xs font-semibold capitalize text-foreground">
                        {listing.condition.replace("-", " ")}
                      </span>

                      <button
                        type="button"
                        onClick={() => void handleFavoriteToggle(listing._id)}
                        disabled={updatingFavoriteId === listing._id}
                        aria-label={
                          isFavorite
                            ? `Remove ${listing.title} from wishlist`
                            : `Add ${listing.title} to wishlist`
                        }
                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-background shadow-md transition hover:scale-110 disabled:opacity-50"
                      >
                        {updatingFavoriteId === listing._id ? (
                          <Loader2
                            size={19}
                            className="animate-spin text-primary"
                          />
                        ) : (
                          <Heart
                            size={20}
                            className={
                              isFavorite
                                ? "fill-red-500 text-red-500"
                                : "text-foreground"
                            }
                          />
                        )}
                      </button>
                    </div>

                    <div className="space-y-4 p-5">
                      <div>
                        <h3 className="line-clamp-1 text-lg font-bold text-foreground">
                          {listing.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
                          {listing.description}
                        </p>
                      </div>

                      <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin size={16} />
                        <span className="line-clamp-1">
                          {listing.location}
                        </span>
                      </p>

                      <div className="flex items-center justify-between border-t border-border pt-4">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Selling Price
                          </p>

                          <p className="mt-1 text-lg font-bold text-foreground">
                            ৳{listing.price.toLocaleString("en-BD")}
                          </p>
                        </div>

                        <Link
                          href={`/listings/${listing._id}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
                        >
                          Details
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    aria-current={currentPage === page ? "page" : undefined}
                    className={`h-10 min-w-10 rounded-xl px-3 text-sm font-semibold ${
                      currentPage === page
                        ? "bg-primary text-primary-foreground"
                        : "border border-border text-foreground hover:bg-secondary"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
