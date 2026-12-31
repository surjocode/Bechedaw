
"use client";

import { useEffect, useState, type FormEvent } from "react";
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
  ClipboardList,
  MapPinned,
  CheckCircle2,
  Truck,
  LockKeyhole,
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

import { getMyProfile } from "@/services/user.service";
import { createOrder } from "@/services/order.service";
import { createCheckoutSession } from "@/services/payment.service";

import { useAuth } from "@/hooks/use-auth";

// ==========================================
// HELPERS
// ==========================================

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

// ==========================================
// COMPONENT
// ==========================================

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { isAuthenticated, loading: authLoading } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Wishlist states
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  // Profile / Delivery Address states
  const [savedAddress, setSavedAddress] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Order states
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);

  // ==========================================
  // FETCH LISTING DETAILS
  // ==========================================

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
      void fetchListing();
    }

    return () => {
      isActive = false;
    };
  }, [id]);

  // ==========================================
  // FETCH SAVED PROFILE ADDRESS
  // ==========================================

  useEffect(() => {
    let isActive = true;

    const fetchProfile = async () => {
      if (authLoading) return;

      if (!isAuthenticated) {
        setSavedAddress("");
        setProfileLoading(false);
        setProfileError(null);
        return;
      }

      try {
        setProfileLoading(true);
        setProfileError(null);

        const result = await getMyProfile();

        if (!result.success) {
          throw new Error(result.message || "Failed to load profile.");
        }

        if (isActive) {
          setSavedAddress(result.data.address?.trim() || "");
        }
      } catch (err: unknown) {
        if (isActive) {
          setProfileError(
            err instanceof Error
              ? err.message
              : "Unable to load your saved delivery address."
          );
        }
      } finally {
        if (isActive) {
          setProfileLoading(false);
        }
      }
    };

    void fetchProfile();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, authLoading]);

  // ==========================================
  // CHECK WISHLIST STATUS
  // ==========================================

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

  // ==========================================
  // TOGGLE WISHLIST
  // ==========================================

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

  // ==========================================
  // HANDLE STRIPE PAYMENT
  // ==========================================

  const handlePayment = async (orderId: string) => {
    try {
      setOrderLoading(true);
      setOrderError(null);

      const result = await createCheckoutSession(orderId);

      if (!result.success || !result.data?.checkoutUrl) {
        throw new Error(
          result.message || "Failed to initialize payment."
        );
      }

      window.location.assign(result.data.checkoutUrl);
    } catch (err: unknown) {
      setOrderError(
        err instanceof Error
          ? err.message
          : "Unable to start payment. Please try again."
      );
    } finally {
      setOrderLoading(false);
    }
  };

  // ==========================================
  // HANDLE ORDER
  // ==========================================

  const handleOrder = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!listing || orderLoading) return;

    setOrderError(null);
    setOrderSuccess(null);

    if (!isAuthenticated) {
      setOrderError(
        "Please login with your buyer account before placing an order."
      );
      return;
    }

    if (profileLoading) {
      setOrderError("Please wait while your delivery address loads.");
      return;
    }

    if (profileError) {
      setOrderError(
        "Unable to load your profile. Please refresh the page and try again."
      );
      return;
    }

    if (savedAddress.trim().length < 5) {
      setOrderError(
        "Please add a valid delivery address to your profile before placing an order."
      );
      return;
    }

    try {
      setOrderLoading(true);

      // Step 1: Create order using saved profile address
      const result = await createOrder({
        listingId: listing._id,
        shippingAddress: savedAddress.trim(),
      });

      if (!result.success || !result.data?._id) {
        throw new Error(
          result.message || "Failed to create order."
        );
      }

      // Step 2: Save order ID
      const orderId = result.data._id;

      setPendingOrderId(orderId);

      setOrderSuccess(
        "Your order has been created successfully. Complete your payment through Stripe to confirm your purchase."
      );

      // Step 3: Create Stripe Checkout Session
      const paymentResult = await createCheckoutSession(orderId);

      if (
        !paymentResult.success ||
        !paymentResult.data?.checkoutUrl
      ) {
        throw new Error(
          paymentResult.message || "Failed to initialize payment."
        );
      }

      // Step 4: Redirect to Stripe
      window.location.assign(paymentResult.data.checkoutUrl);
    } catch (err: unknown) {
      setOrderError(
        err instanceof Error
          ? err.message
          : "Failed to place order. Please try again."
      );
    } finally {
      setOrderLoading(false);
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <main className="min-h-screen bg-[#faf7f2] px-5 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Back */}
        <Link
          href="/all-equipment"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#806b5e] transition hover:text-orange-600"
        >
          <ArrowLeft size={18} />
          Back to Listings
        </Link>

        {/* Loading */}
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

        {/* Error */}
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

        {/* Listing Details */}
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

              {/* Condition and Views */}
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
                  One-time purchase price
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
                      This listing is currently available on BazarLoop.
                    </p>
                  </div>
                </div>
              </div>

              {/* ====================================== */}
              {/* PURCHASE SECTION */}
              {/* ====================================== */}

              <div className="mt-8 border-t border-[#eee5dc] pt-8">

                {/* Purchase Heading */}
                <div className="mb-6">
                  <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-xs font-semibold text-orange-700">
                    <ClipboardList size={15} />
                    Secure Purchase
                  </span>

                  <h2 className="mt-4 text-2xl font-bold text-[#442719]">
                    Purchase This Listing
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-[#806b5e]">
                    Complete your purchase securely using your saved delivery address.
                  </p>
                </div>

                {/* Order Error */}
                {orderError && (
                  <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={19} className="mt-0.5 shrink-0" />
                    <p>{orderError}</p>
                  </div>
                )}

                {/* Order Success */}
                {orderSuccess && (
                  <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        size={21}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <div>
                        <p className="text-sm font-semibold text-emerald-800">
                          Order Created
                        </p>

                        <p className="mt-1 text-sm leading-6 text-emerald-700">
                          {orderSuccess}
                        </p>

                        {pendingOrderId && (
                          <Link
                            href="/dashboard/my-orders"
                            className="mt-3 block text-sm font-semibold text-emerald-800 underline"
                          >
                            View My Orders
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Retry Payment */}
                {pendingOrderId && orderError && (
                  <button
                    type="button"
                    onClick={() => {
                      void handlePayment(pendingOrderId);
                    }}
                    disabled={orderLoading}
                    className="mb-5 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {orderLoading ? (
                      <>
                        <RefreshCw
                          size={17}
                          className="animate-spin"
                        />
                        Processing...
                      </>
                    ) : (
                      <>
                        <RefreshCw size={17} />
                        Retry Payment
                      </>
                    )}
                  </button>
                )}

                {/* Order Form */}
                {!pendingOrderId && (
                  <form
                    onSubmit={handleOrder}
                    className="space-y-5"
                  >

                    {/* Delivery Address Card */}
                    <div className="overflow-hidden rounded-2xl border border-[#eee5dc] bg-[#faf7f2]">

                      <div className="flex items-center justify-between gap-3 border-b border-[#eee5dc] px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
                            <Truck size={19} />
                          </div>

                          <div>
                            <h3 className="text-sm font-bold text-[#442719]">
                              Delivery Address
                            </h3>

                            <p className="text-xs text-[#806b5e]">
                              Saved in your profile
                            </p>
                          </div>
                        </div>

                        {isAuthenticated && (
                          <Link
                            href="/dashboard/profile"
                            className="text-xs font-semibold text-orange-600 transition hover:text-orange-700"
                          >
                            Edit Address
                          </Link>
                        )}
                      </div>

                      <div className="p-5">
                        {authLoading || profileLoading ? (
                          <div className="flex items-center gap-3 py-2 text-sm text-[#806b5e]">
                            <RefreshCw
                              size={18}
                              className="animate-spin text-orange-600"
                            />
                            Loading your saved address...
                          </div>
                        ) : !isAuthenticated ? (
                          <div className="flex items-start gap-3">
                            <MapPinned
                              size={21}
                              className="mt-0.5 shrink-0 text-orange-600"
                            />

                            <div>
                              <p className="text-sm font-semibold text-[#442719]">
                                Login to continue
                              </p>

                              <p className="mt-1 text-xs leading-5 text-[#806b5e]">
                                Please login to access your saved delivery address and place an order.
                              </p>

                              <Link
                                href="/login"
                                className="mt-3 inline-flex rounded-lg bg-orange-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-orange-700"
                              >
                                Login to Your Account
                              </Link>
                            </div>
                          </div>
                        ) : profileError ? (
                          <div className="flex items-start gap-3 text-sm text-red-600">
                            <AlertCircle
                              size={20}
                              className="mt-0.5 shrink-0"
                            />

                            <div>
                              <p className="font-semibold">
                                Unable to load delivery address
                              </p>

                              <p className="mt-1 text-xs">
                                {profileError}
                              </p>

                              <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="mt-3 text-xs font-semibold underline"
                              >
                                Try Again
                              </button>
                            </div>
                          </div>
                        ) : savedAddress.length >= 5 ? (
                          <div className="flex items-start gap-3">
                            <MapPinned
                              size={21}
                              className="mt-0.5 shrink-0 text-orange-600"
                            />

                            <div>
                              <p className="text-sm font-semibold text-[#442719]">
                                Your saved delivery address
                              </p>

                              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#665348]">
                                {savedAddress}
                              </p>

                              <div className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-700">
                                <CheckCircle2 size={15} />
                                Ready for delivery
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start gap-3">
                            <MapPinned
                              size={21}
                              className="mt-0.5 shrink-0 text-orange-600"
                            />

                            <div>
                              <p className="text-sm font-semibold text-[#442719]">
                                Delivery address not found
                              </p>

                              <p className="mt-1 text-xs leading-5 text-[#806b5e]">
                                Add your delivery address to your profile before placing an order.
                              </p>

                              <Link
                                href="/dashboard/profile"
                                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-orange-700"
                              >
                                <MapPin size={14} />
                                Add Delivery Address
                              </Link>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Price Notice */}
                    <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-orange-800">
                          Order Total
                        </span>

                        <span className="text-2xl font-bold text-orange-700">
                          ৳{listing.price.toLocaleString("en-BD")}
                        </span>
                      </div>

                      <div className="mt-3 flex items-start gap-2 border-t border-orange-200 pt-3">
                        <ShieldCheck
                          size={17}
                          className="mt-0.5 shrink-0 text-orange-700"
                        />

                        <p className="text-xs leading-5 text-orange-800">
                          Your order amount will be verified securely by the server. Payment will be processed through Stripe.
                        </p>
                      </div>
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={
                        orderLoading ||
                        !isAuthenticated ||
                        authLoading ||
                        profileLoading ||
                        !!profileError ||
                        savedAddress.trim().length < 5
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-4 font-semibold text-white shadow-lg shadow-orange-600/20 transition hover:-translate-y-0.5 hover:bg-orange-700 hover:shadow-orange-600/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                    >
                      {orderLoading ? (
                        <>
                          <RefreshCw
                            size={18}
                            className="animate-spin"
                          />
                          Processing...
                        </>
                      ) : (
                        <>
                          <LockKeyhole size={18} />
                          Place Order & Pay
                        </>
                      )}
                    </button>

                    <p className="flex items-center justify-center gap-2 text-center text-xs leading-5 text-[#806b5e]">
                      <ShieldCheck size={15} className="shrink-0" />
                      Secure payment powered by Stripe.
                    </p>

                  </form>
                )}
              </div>

              {/* ====================================== */}
              {/* WISHLIST */}
              {/* ====================================== */}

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
