
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import {
  ArrowLeft,
  MapPin,
  Package,
  ShieldCheck,
  RefreshCw,
  ClipboardList,
  MapPinned,
  CheckCircle2,
  Eye,
  CalendarDays,
} from "lucide-react";

import {
  getListingById,
  type Listing,
} from "@/services/listing.service";

import { createOrder } from "@/services/order.service";
import { createCheckoutSession } from "@/services/payment.service";

// ==========================================
// COMPONENT
// ==========================================

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [listing, setListing] = useState<Listing | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Order form
  const [address, setAddress] = useState("");

  // Order and payment states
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

      // Redirect to Stripe Hosted Checkout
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

    if (!listing) return;

    setOrderError(null);
    setOrderSuccess(null);

    if (address.trim().length < 5) {
      setOrderError("Please enter a valid shipping address.");
      return;
    }

    try {
      setOrderLoading(true);

      // Step 1: Create order in MongoDB
      const result = await createOrder({
        listingId: listing._id,
        shippingAddress: address.trim(),
      });

      if (!result.success || !result.data?._id) {
        throw new Error(
          result.message || "Failed to create order."
        );
      }

      // Step 2: Save order ID for payment retry
      const orderId = result.data._id;

      setPendingOrderId(orderId);

      setOrderSuccess(
        "Your order has been created successfully. Complete your payment through Stripe to confirm your purchase."
      );

      // Step 3: Start Stripe Checkout
      await handlePayment(orderId);
    } catch (err: unknown) {
      setOrderError(
        err instanceof Error
          ? err.message
          : "Failed to create order. Please try again."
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

        {/* Back Button */}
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
            <Package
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
                  className="object-cover transition duration-500 hover:scale-105"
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

              {/* Condition */}
              <span className="inline-block rounded-full bg-orange-100 px-4 py-2 text-xs font-semibold capitalize text-orange-700">
                {listing.condition.replace("-", " ")}
              </span>

              <h1 className="mt-5 text-3xl font-bold text-[#442719] sm:text-4xl">
                {listing.title}
              </h1>

              <p className="mt-4 text-sm leading-7 text-[#806b5e]">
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

              {/* Additional Information */}
              <div className="mt-7 space-y-5">

                <div className="flex items-center gap-3">
                  <MapPin
                    className="shrink-0 text-orange-600"
                    size={20}
                  />

                  <span className="text-sm text-[#665348]">
                    {listing.location}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays
                    className="shrink-0 text-orange-600"
                    size={20}
                  />

                  <span className="text-sm text-[#665348]">
                    Listed on{" "}
                    {new Date(
                      listing.createdAt
                    ).toLocaleDateString("en-GB")}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Eye
                    className="shrink-0 text-orange-600"
                    size={20}
                  />

                  <span className="text-sm text-[#665348]">
                    {listing.views} views
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <ShieldCheck
                    className="shrink-0 text-orange-600"
                    size={20}
                  />

                  <span className="text-sm text-[#665348]">
                    Verified listing
                  </span>
                </div>
              </div>

              {/* Availability Information */}
              <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-center gap-3">
                  <ShieldCheck
                    size={22}
                    className="shrink-0 text-emerald-600"
                  />

                  <div>
                    <h2 className="font-semibold text-emerald-800">
                      Listing Available
                    </h2>

                    <p className="mt-1 text-sm text-emerald-700">
                      This listing is approved and available on BazarLoop.
                    </p>
                  </div>
                </div>
              </div>

              {/* ====================================== */}
              {/* PURCHASE FORM */}
              {/* ====================================== */}

              <div className="mt-8 border-t border-[#eee5dc] pt-8">

                <div className="mb-6">
                  <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-xs font-semibold text-orange-700">
                    <ClipboardList size={15} />
                    Secure Purchase
                  </span>

                  <h2 className="mt-4 text-2xl font-bold text-[#442719]">
                    Purchase This Listing
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-[#806b5e]">
                    Provide your shipping address to place your order.
                  </p>
                </div>

                {/* Order Error */}
                {orderError && (
                  <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {orderError}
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

                      <div className="w-full">
                        <p className="text-sm font-semibold text-emerald-800">
                          Order Created
                        </p>

                        <p className="mt-1 text-sm leading-6 text-emerald-700">
                          {orderSuccess}
                        </p>

                        {pendingOrderId && orderError && (
                          <button
                            type="button"
                            onClick={() => {
                              void handlePayment(pendingOrderId);
                            }}
                            disabled={orderLoading}
                            className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {orderLoading ? (
                              <>
                                <RefreshCw
                                  size={16}
                                  className="animate-spin"
                                />
                                Processing...
                              </>
                            ) : (
                              <>
                                <RefreshCw size={16} />
                                Retry Payment
                              </>
                            )}
                          </button>
                        )}

                        <Link
                          href="/dashboard/my-orders"
                          className="mt-3 block text-sm font-semibold text-emerald-800 underline"
                        >
                          View My Orders
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleOrder}
                  className="space-y-5"
                >

                  {/* Shipping Address */}
                  <div>
                    <label
                      htmlFor="address"
                      className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#665348]"
                    >
                      <MapPinned
                        size={16}
                        className="text-orange-600"
                      />
                      Shipping Address
                    </label>

                    <textarea
                      id="address"
                      value={address}
                      onChange={(event) => {
                        setAddress(event.target.value);
                        setOrderError(null);
                      }}
                      placeholder="Enter your complete shipping address"
                      required
                      minLength={5}
                      maxLength={500}
                      rows={4}
                      disabled={!!pendingOrderId}
                      className="w-full resize-y rounded-xl border border-[#eee5dc] bg-[#faf7f2] px-4 py-3 text-sm text-[#442719] outline-none transition focus:border-orange-500 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>

                  {/* Price Notice */}
                  <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                    <p className="text-sm font-semibold text-orange-800">
                      Order Total: ৳
                      {listing.price.toLocaleString("en-BD")}
                    </p>

                    <p className="mt-2 text-xs leading-5 text-orange-700">
                      Your order amount will be verified securely by the server. Payment will be processed through Stripe.
                    </p>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={orderLoading || !!pendingOrderId}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-4 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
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
                        <ClipboardList size={18} />
                        Place Order & Pay
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs leading-5 text-[#806b5e]">
                    You will be redirected to Stripe&apos;s secure Checkout page. Your order will be confirmed only after successful payment verification.
                  </p>

                </form>
              </div>

              {/* Explore More Listings */}
              <Link
                href="/all-equipment"
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-[#eee5dc] bg-white px-6 py-4 font-semibold text-[#806b5e] transition hover:border-orange-300 hover:text-orange-600"
              >
                <ArrowLeft size={18} />
                Explore More Listings
              </Link>

            </div>
          </div>
        )}
      </div>
    </main>
  );
}
