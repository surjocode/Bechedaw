
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import {
  Package,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  MapPin,
  ShieldCheck,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
  Boxes,
  TrendingUp,
  AlertCircle,
  Tag,
  UserRound,
  RotateCcw,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAllAdminListings,
  updateAdminListingStatus,
  updateAdminListing,
  deleteAdminListing,
} from "@/services/admin.service";

import type {
  Listing,
  ListingCondition,
  ListingStatus,
} from "@/services/listing.service";

// ==========================================
// TYPES
// ==========================================

type ListingFormData = {
  title: string;
  description: string;
  images: string;
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
  isFeatured: boolean;
};

const emptyForm: ListingFormData = {
  title: "",
  description: "",
  images: "",
  price: 0,
  categoryId: "",
  condition: "used",
  location: "",
  isFeatured: false,
};

const LISTING_STATUSES: ListingStatus[] = [
  "pending",
  "approved",
  "rejected",
  "sold",
  "active",
];

// ==========================================
// HELPERS
// ==========================================

const formatPrice = (price: number) =>
  `৳${price.toLocaleString("en-BD")}`;

const getStatusStyle = (status: ListingStatus) => {
  switch (status) {
    case "approved":
    case "active":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";

    case "rejected":
      return "bg-red-50 text-red-700 border-red-200";

    case "sold":
      return "bg-blue-50 text-blue-700 border-blue-200";

    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
};

const getStatusIcon = (status: ListingStatus) => {
  switch (status) {
    case "approved":
    case "active":
      return CheckCircle;

    case "rejected":
      return XCircle;

    case "sold":
      return Package;

    default:
      return Clock;
  }
};

const formatStatus = (status: ListingStatus) =>
  status.charAt(0).toUpperCase() + status.slice(1);

// ==========================================
// COMPONENT
// ==========================================

export default function ManageListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [editingListing, setEditingListing] =
    useState<Listing | null>(null);

  const [editForm, setEditForm] =
    useState<ListingFormData>(emptyForm);

  const [saving, setSaving] = useState(false);

  // ==========================================
  // FETCH LISTINGS
  // ==========================================

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllAdminListings();

      if (!response.success) {
        throw new Error(
          response.message || "Failed to load listings."
        );
      }

      setListings(response.data);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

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

  // ==========================================
  // STATISTICS
  // ==========================================

  const statusCounts = useMemo(
    () => ({
      pending: listings.filter(
        (item) => item.status === "pending"
      ).length,

      approved: listings.filter(
        (item) =>
          item.status === "approved" ||
          item.status === "active"
      ).length,

      rejected: listings.filter(
        (item) => item.status === "rejected"
      ).length,

      sold: listings.filter(
        (item) => item.status === "sold"
      ).length,
    }),
    [listings]
  );

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredListings = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return listings.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(normalizedSearch) ||
        item.description.toLowerCase().includes(normalizedSearch) ||
        item.sellerId.toLowerCase().includes(normalizedSearch) ||
        item.categoryId.toLowerCase().includes(normalizedSearch) ||
        item.location.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" ||
        item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [listings, search, statusFilter]);

  // ==========================================
  // STATUS UPDATE
  // ==========================================

  const handleStatusUpdate = async (
    id: string,
    status: ListingStatus
  ) => {
    try {
      setUpdatingId(id);

      const response = await updateAdminListingStatus(id, status);

      if (!response.success) {
        throw new Error(
          response.message || "Status update failed."
        );
      }

      setListings((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, status }
            : item
        )
      );

      toast.success(
        `Listing status changed to ${formatStatus(status)}.`
      );
    } catch (err: unknown) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // EDIT LISTING
  // ==========================================

  const handleEditClick = (item: Listing) => {
    setEditingListing(item);

    setEditForm({
      title: item.title,
      description: item.description,
      images: item.images.join("\n"),
      price: item.price,
      categoryId: item.categoryId,
      condition: item.condition,
      location: item.location,
      isFeatured: item.isFeatured,
    });
  };

  // ==========================================
  // UPDATE LISTING
  // ==========================================

  const handleUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editingListing) return;

    const images = editForm.images
      .split("\n")
      .map((image) => image.trim())
      .filter(Boolean);

    if (
      !editForm.title.trim() ||
      !editForm.description.trim() ||
      !editForm.categoryId.trim() ||
      !editForm.location.trim() ||
      !Number.isFinite(editForm.price) ||
      editForm.price <= 0 ||
      images.length === 0 ||
      images.length > 10
    ) {
      toast.error(
        "Please enter valid listing information. Add 1 to 10 image URLs."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await updateAdminListing(
        editingListing._id,
        {
          title: editForm.title.trim(),
          description: editForm.description.trim(),
          images,
          price: editForm.price,
          categoryId: editForm.categoryId.trim(),
          condition: editForm.condition,
          location: editForm.location.trim(),
          isFeatured: editForm.isFeatured,
        }
      );

      if (!response.success) {
        throw new Error(
          response.message || "Listing update failed."
        );
      }

      setListings((previous) =>
        previous.map((item) =>
          item._id === editingListing._id
            ? response.data
            : item
        )
      );

      toast.success("Listing updated successfully.");

      setEditingListing(null);
      setEditForm(emptyForm);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DELETE LISTING
  // ==========================================

  const handleDelete = async (item: Listing) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(item._id);

      const response = await deleteAdminListing(item._id);

      if (!response.success) {
        throw new Error(
          response.message || "Listing deletion failed."
        );
      }

      setListings((previous) =>
        previous.filter(
          (listing) => listing._id !== item._id
        )
      );

      toast.success("Listing deleted successfully.");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================
  // STAT CARDS
  // ==========================================

  const statCards = [
    {
      title: "Total Listings",
      value: listings.length,
      description: "All submitted listings",
      icon: Boxes,
      iconStyle: "bg-blue-50 text-blue-600",
      borderStyle: "border-blue-100",
    },
    {
      title: "Pending Review",
      value: statusCounts.pending,
      description: "Waiting for approval",
      icon: Clock,
      iconStyle: "bg-amber-50 text-amber-600",
      borderStyle: "border-amber-100",
    },
    {
      title: "Approved / Active",
      value: statusCounts.approved,
      description: "Visible in marketplace",
      icon: CheckCircle,
      iconStyle: "bg-emerald-50 text-emerald-600",
      borderStyle: "border-emerald-100",
    },
    {
      title: "Rejected",
      value: statusCounts.rejected,
      description: "Listings not approved",
      icon: XCircle,
      iconStyle: "bg-red-50 text-red-600",
      borderStyle: "border-red-100",
    },
  ];

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">

      {/* HEADER */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#442719] via-[#66391f] to-[#9a4a20] p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-orange-100">
              <ShieldCheck size={14} />
              ADMIN CONTROL CENTER
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Manage Listings
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-orange-100/80">
              Review seller submissions, manage marketplace
              listings, and control listing approval.
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur sm:h-20 sm:w-20">
            <Package size={38} className="text-orange-100" />
          </div>
        </div>

        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="absolute -bottom-24 right-40 h-52 w-52 rounded-full border-[30px] border-white/5" />
      </section>

      {/* STATISTICS */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className={`group rounded-2xl border ${item.borderStyle} bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#9b8a7e]">
                    {item.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#442719]">
                    {item.value.toLocaleString("en-BD")}
                  </h2>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconStyle} transition group-hover:scale-110`}
                >
                  <Icon size={23} />
                </div>
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-xs text-[#9b8a7e]">
                <TrendingUp size={14} />
                {item.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* FILTER TOOLBAR */}

      <section className="rounded-2xl border border-[#eee4da] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#442719]">
              Marketplace Listings
            </h2>

            <p className="mt-1 text-sm text-[#9b8a7e]">
              Search, filter and manage all seller submissions.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            {/* SEARCH */}

            <div className="flex items-center gap-2 rounded-xl border border-[#eee4da] bg-[#faf8f5] px-3.5 transition focus-within:border-[#ea580c] focus-within:bg-white">
              <Search size={18} className="shrink-0 text-[#9b8a7e]" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search listings..."
                aria-label="Search listings"
                className="w-full bg-transparent py-3 text-sm text-[#442719] outline-none placeholder:text-[#b6a79c] sm:w-48"
              />
            </div>

            {/* STATUS FILTER */}

            <div className="flex items-center gap-2 rounded-xl border border-[#eee4da] bg-[#faf8f5] px-3.5">
              <Filter size={17} className="text-[#9b8a7e]" />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                aria-label="Filter listings by status"
                className="w-full cursor-pointer bg-transparent py-3 text-sm text-[#6b5a50] outline-none"
              >
                <option value="all">All Status</option>
                {LISTING_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>
            </div>

            {/* REFRESH */}

            <button
              type="button"
              onClick={() => void fetchListings()}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#eee4da] bg-white px-4 py-3 text-sm font-semibold text-[#442719] transition hover:border-[#ea580c] hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {/* LISTINGS TABLE */}

      <section className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white shadow-sm">

        <div className="flex flex-col gap-2 border-b border-[#eee4da] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-bold text-[#442719]">
              All Listings
            </h3>

            <p className="mt-1 text-xs text-[#9b8a7e]">
              Manage listing details and approval status.
            </p>
          </div>

          <span className="w-fit rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#ea580c]">
            {filteredListings.length} Listings
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-[#faf8f5] text-[11px] font-bold uppercase tracking-wider text-[#9b8a7e]">
              <tr>
                <th className="px-5 py-4">Listing</th>
                <th className="px-5 py-4">Seller ID</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Condition</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr
                    key={index}
                    className="border-t border-[#eee4da]"
                  >
                    <td colSpan={7} className="px-5 py-5">
                      <div className="h-8 animate-pulse rounded-lg bg-[#f5f0eb]" />
                    </td>
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <AlertCircle
                      size={36}
                      className="mx-auto text-red-500"
                    />

                    <p className="mt-3 font-semibold text-red-600">
                      {error}
                    </p>

                    <button
                      type="button"
                      onClick={() => void fetchListings()}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#ea580c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c94b08]"
                    >
                      <RotateCcw size={15} />
                      Try Again
                    </button>
                  </td>
                </tr>
              ) : filteredListings.length > 0 ? (
                filteredListings.map((item) => {
                  const StatusIcon = getStatusIcon(item.status);

                  return (
                    <tr
                      key={item._id}
                      className="border-t border-[#eee4da] transition hover:bg-[#fdfbf9]"
                    >
                      {/* LISTING */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#eee4da] bg-[#fff5ec] text-[#ea580c]">
                            {item.images[0] ? (
                              <Image
                                src={item.images[0]}
                                alt={item.title}
                                width={48}
                                height={48}
                                unoptimized
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package size={22} />
                            )}
                          </div>

                          <div className="max-w-[200px]">
                            <p className="truncate text-sm font-bold text-[#442719]">
                              {item.title}
                            </p>

                            <p className="mt-1 flex items-center gap-1 text-xs text-[#9b8a7e]">
                              <Tag size={12} />
                              {item.condition}
                            </p>

                            {item.isFeatured && (
                              <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-600">
                                <Star size={11} />
                                Featured
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* SELLER */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                            <UserRound size={15} />
                          </div>

                          <span className="max-w-[150px] truncate text-xs font-medium text-[#6b5a50]">
                            {item.sellerId}
                          </span>
                        </div>
                      </td>

                      {/* LOCATION */}

                      <td className="px-5 py-4">
                        <div className="flex max-w-[150px] items-center gap-1.5 text-xs text-[#6b5a50]">
                          <MapPin
                            size={14}
                            className="shrink-0 text-[#ea580c]"
                          />

                          <span className="truncate">
                            {item.location}
                          </span>
                        </div>
                      </td>

                      {/* PRICE */}

                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-[#442719]">
                          {formatPrice(item.price)}
                        </p>
                      </td>

                      {/* CONDITION */}

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-[#f5f0eb] px-2.5 py-1.5 text-xs font-semibold capitalize text-[#6b5a50]">
                          {item.condition}
                        </span>
                      </td>

                      {/* STATUS */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <StatusIcon
                            size={16}
                            className={
                              item.status === "approved" ||
                              item.status === "active"
                                ? "text-emerald-600"
                                : item.status === "rejected"
                                  ? "text-red-600"
                                  : item.status === "sold"
                                    ? "text-blue-600"
                                    : "text-amber-600"
                            }
                          />

                          <select
                            value={item.status}
                            onChange={(event) =>
                              void handleStatusUpdate(
                                item._id,
                                event.target.value as ListingStatus
                              )
                            }
                            disabled={updatingId === item._id}
                            aria-label={`Change ${item.title} status`}
                            className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-bold outline-none transition focus:ring-2 focus:ring-orange-200 disabled:cursor-not-allowed disabled:opacity-50 ${getStatusStyle(item.status)}`}
                          >
                            {LISTING_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {formatStatus(status)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      {/* ACTIONS */}

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditClick(item)}
                            title="Edit listing"
                            aria-label="Edit listing"
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            disabled={deletingId === item._id}
                            onClick={() => void handleDelete(item)}
                            title="Delete listing"
                            aria-label="Delete listing"
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                          >
                            {deletingId === item._id ? (
                              <RefreshCw
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>

                          {updatingId === item._id && (
                            <span className="text-[10px] text-[#9b8a7e]">
                              Updating...
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-20 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff5ec] text-[#ea580c]">
                      <Package size={30} />
                    </div>

                    <h3 className="mt-4 font-bold text-[#442719]">
                      No Listings Found
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm text-[#9b8a7e]">
                      No listings match your current search or
                      selected status filter.
                    </p>

                    {(search || statusFilter !== "all") && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setStatusFilter("all");
                        }}
                        className="mt-4 text-sm font-bold text-[#ea580c] hover:underline"
                      >
                        Clear Filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}

        <div className="flex flex-col gap-2 border-t border-[#eee4da] bg-[#fdfbf9] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#9b8a7e]">
            Showing{" "}
            <span className="font-bold text-[#442719]">
              {filteredListings.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-[#442719]">
              {listings.length}
            </span>{" "}
            listings
          </p>

          <p className="flex items-center gap-1.5 text-xs text-[#9b8a7e]">
            <ShieldCheck size={14} className="text-emerald-600" />
            Admin listing management
          </p>
        </div>
      </section>

      {/* APPROVAL INFORMATION */}

      <section className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-white p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h3 className="font-bold text-emerald-900">
              Listing Approval Process
            </h3>

            <p className="mt-1 text-sm leading-6 text-emerald-800/80">
              Review listing information before approving a
              submission. Only approved or active listings should
              appear in the public marketplace.
            </p>
          </div>
        </div>
      </section>

      {/* EDIT MODAL */}

      {editingListing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#24160f]/60 p-3 backdrop-blur-sm sm:p-5"
          onClick={(event) => {
            if (
              event.target === event.currentTarget &&
              !saving
            ) {
              setEditingListing(null);
            }
          }}
        >
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between bg-gradient-to-r from-[#442719] to-[#85401f] px-6 py-5 text-white">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-200">
                  <Pencil size={13} />
                  Listing Management
                </div>

                <h2 className="mt-2 text-xl font-bold">
                  Update Listing
                </h2>

                <p className="mt-1 text-xs text-orange-100/80">
                  Edit listing information and marketplace details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingListing(null)}
                disabled={saving}
                aria-label="Close edit form"
                className="rounded-xl bg-white/10 p-2.5 text-white transition hover:bg-white/20 disabled:opacity-40"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL FORM */}

            <form
              onSubmit={handleUpdate}
              className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-7"
            >
              <div className="grid gap-4 sm:grid-cols-2">

                {/* TITLE */}

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-[#442719]">
                    Listing Title *
                  </label>

                  <input
                    required
                    value={editForm.title}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        title: event.target.value,
                      })
                    }
                    placeholder="Enter listing title"
                    className="w-full rounded-xl border border-[#eee4da] bg-[#fdfbf9] px-4 py-3 text-sm outline-none transition focus:border-[#ea580c] focus:bg-white"
                  />
                </div>

                {/* CATEGORY ID */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#442719]">
                    Category ID *
                  </label>

                  <input
                    required
                    value={editForm.categoryId}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        categoryId: event.target.value,
                      })
                    }
                    placeholder="Enter MongoDB category ID"
                    className="w-full rounded-xl border border-[#eee4da] bg-[#fdfbf9] px-4 py-3 text-sm outline-none transition focus:border-[#ea580c] focus:bg-white"
                  />
                </div>

                {/* PRICE */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#442719]">
                    Price (৳) *
                  </label>

                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={editForm.price}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        price: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#eee4da] bg-[#fdfbf9] px-4 py-3 text-sm outline-none transition focus:border-[#ea580c] focus:bg-white"
                  />
                </div>

                {/* CONDITION */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#442719]">
                    Condition *
                  </label>

                  <select
                    required
                    value={editForm.condition}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        condition: event.target.value as ListingCondition,
                      })
                    }
                    className="w-full rounded-xl border border-[#eee4da] bg-[#fdfbf9] px-4 py-3 text-sm outline-none transition focus:border-[#ea580c]"
                  >
                    <option value="new">New</option>
                    <option value="like-new">Like New</option>
                    <option value="used">Used</option>
                    <option value="refurbished">Refurbished</option>
                  </select>
                </div>

                {/* LOCATION */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#442719]">
                    Location *
                  </label>

                  <div className="relative">
                    <MapPin
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9b8a7e]"
                    />

                    <input
                      required
                      value={editForm.location}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          location: event.target.value,
                        })
                      }
                      placeholder="Enter listing location"
                      className="w-full rounded-xl border border-[#eee4da] bg-[#fdfbf9] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#ea580c] focus:bg-white"
                    />
                  </div>
                </div>

                {/* DESCRIPTION */}

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-[#442719]">
                    Description *
                  </label>

                  <textarea
                    required
                    rows={4}
                    value={editForm.description}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        description: event.target.value,
                      })
                    }
                    placeholder="Write listing description..."
                    className="w-full resize-y rounded-xl border border-[#eee4da] bg-[#fdfbf9] px-4 py-3 text-sm outline-none transition focus:border-[#ea580c] focus:bg-white"
                  />
                </div>

                {/* IMAGE URLS */}

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-[#442719]">
                    Image URLs *
                  </label>

                  <textarea
                    required
                    rows={4}
                    value={editForm.images}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        images: event.target.value,
                      })
                    }
                    placeholder="Enter one image URL per line"
                    className="w-full resize-y rounded-xl border border-[#eee4da] bg-[#fdfbf9] px-4 py-3 text-sm outline-none transition focus:border-[#ea580c] focus:bg-white"
                  />

                  <p className="mt-1 text-xs text-[#9b8a7e]">
                    Add 1 to 10 image URLs, one URL per line.
                  </p>
                </div>

                {/* FEATURED */}

                <div className="sm:col-span-2">
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#eee4da] bg-[#fdfbf9] p-4">
                    <input
                      type="checkbox"
                      checked={editForm.isFeatured}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          isFeatured: event.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#ea580c]"
                    />

                    <span>
                      <span className="flex items-center gap-2 text-sm font-semibold text-[#442719]">
                        <Star size={15} className="text-amber-500" />
                        Featured Listing
                      </span>

                      <span className="mt-1 block text-xs text-[#9b8a7e]">
                        Show this listing in the featured section.
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              {/* MODAL FOOTER */}

              <div className="flex flex-col-reverse gap-3 border-t border-[#eee4da] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setEditingListing(null)}
                  disabled={saving}
                  className="rounded-xl border border-[#eee4da] px-5 py-3 text-sm font-semibold text-[#6b5a50] transition hover:bg-[#faf7f2] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#ea580c] px-6 py-3 text-sm font-bold text-white shadow-md shadow-orange-200 transition hover:bg-[#c94b08] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
