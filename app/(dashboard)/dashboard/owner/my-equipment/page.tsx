
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Package,
  Pencil,
  Trash2,
  Eye,
  Filter,
  ArrowUpRight,
  X,
  RefreshCw,
  MapPin,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";

import { useAuth } from "@/hooks/use-auth";

import {
  getMyListings,
  updateListing,
  deleteListing,
  type Listing,
  type ListingCondition,
  type ListingStatus,
} from "@/services/listing.service";

interface EditFormData {
  title: string;
  description: string;
  categoryId: string;
  condition: ListingCondition;
  price: string;
  location: string;
  images: string;
}

const initialFormData: EditFormData = {
  title: "",
  description: "",
  categoryId: "",
  condition: "used",
  price: "",
  location: "",
  images: "",
};

const statusStyles: Record<ListingStatus, string> = {
  pending: "bg-orange-50 text-orange-600",
  approved: "bg-green-50 text-green-600",
  active: "bg-green-50 text-green-600",
  rejected: "bg-red-50 text-red-600",
  sold: "bg-blue-50 text-blue-600",
};

const statusIcons: Record<ListingStatus, typeof Clock> = {
  pending: Clock,
  approved: CheckCircle,
  active: CheckCircle,
  rejected: XCircle,
  sold: Package,
};

const conditionLabels: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export default function MyEquipmentPage() {
  const router = useRouter();

  const {
    isAuthenticated,
    loading: authLoading,
    isSeller,
  } = useAuth();

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [formData, setFormData] = useState<EditFormData>(initialFormData);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getMyListings();

      if (!result.success) {
        throw new Error(result.message || "Failed to fetch listings.");
      }

      setListings(result.data);
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to fetch your listings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Authentication and authorization
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (!isSeller) {
      router.replace("/dashboard");
      return;
    }

    let isActive = true;

    void Promise.resolve().then(() => {
      if (isActive) {
        void fetchListings();
      }
    });

    return () => {
      isActive = false;
    };
  }, [authLoading, isAuthenticated, isSeller, router, fetchListings]);

  // Search and status filtering
  const filteredListings = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return listings.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchValue) ||
        item.description.toLowerCase().includes(searchValue) ||
        item.location.toLowerCase().includes(searchValue) ||
        item.categoryId.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [listings, search, statusFilter]);

  // Summary statistics
  const summary = useMemo(
    () => [
      {
        title: "Total Listings",
        value: listings.length,
        color: "text-gray-900",
        icon: Package,
        bg: "bg-orange-50",
      },
      {
        title: "Approved",
        value: listings.filter(
          (item) => item.status === "approved" || item.status === "active"
        ).length,
        color: "text-green-600",
        icon: CheckCircle,
        bg: "bg-green-50",
      },
      {
        title: "Pending",
        value: listings.filter((item) => item.status === "pending").length,
        color: "text-orange-600",
        icon: Clock,
        bg: "bg-orange-50",
      },
      {
        title: "Sold",
        value: listings.filter((item) => item.status === "sold").length,
        color: "text-blue-600",
        icon: Package,
        bg: "bg-blue-50",
      },
    ],
    [listings]
  );

  // Open edit modal
  const handleEdit = (item: Listing) => {
    setError(null);
    setSuccess("");
    setEditingListing(item);

    setFormData({
      title: item.title,
      description: item.description,
      categoryId: item.categoryId,
      condition: item.condition,
      price: String(item.price),
      location: item.location,
      images: item.images.join("\n"),
    });
  };

  const handleCloseEdit = () => {
    if (saving) return;

    setEditingListing(null);
    setFormData(initialFormData);
  };

  // Update listing
  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingListing) return;

    const price = Number(formData.price);

    const images = formData.images
      .split("\n")
      .map((image) => image.trim())
      .filter(Boolean);

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid selling price.");
      return;
    }

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.categoryId.trim() ||
      !formData.location.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (images.length === 0 || images.length > 10) {
      setError("Please provide between 1 and 10 image URLs.");
      return;
    }

    if (images.some((image) => image.length > 2048)) {
      setError("Each image URL must be 2048 characters or fewer.");
      return;
    }

    if (
      images.some((image) => {
        try {
          const url = new URL(image);
          return url.protocol !== "http:" && url.protocol !== "https:";
        } catch {
          return true;
        }
      })
    ) {
      setError("Please provide valid HTTP or HTTPS image URLs.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess("");

      const result = await updateListing(editingListing._id, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        categoryId: formData.categoryId.trim(),
        condition: formData.condition,
        price,
        location: formData.location.trim(),
        images,
      });

      if (!result.success) {
        throw new Error(result.message || "Failed to update listing.");
      }

      setEditingListing(null);
      setFormData(initialFormData);
      setSuccess(
        "Listing updated successfully. It is now pending admin approval."
      );

      await fetchListings();
    } catch (error: unknown) {
      setError(
        error instanceof Error ? error.message : "Failed to update listing."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete listing
  const handleDelete = async (id: string, title: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError(null);
      setSuccess("");

      const result = await deleteListing(id);

      if (!result.success) {
        throw new Error(result.message || "Failed to delete listing.");
      }

      setListings((previous) => previous.filter((item) => item._id !== id));
      setSuccess("Listing deleted successfully.");
    } catch (error: unknown) {
      setError(
        error instanceof Error ? error.message : "Failed to delete listing."
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-orange-500" size={32} />
          <p className="mt-3 text-sm text-gray-500">
            Loading your listings...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isSeller) {
    return null;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Seller Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
            My Listings
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your products and marketplace listings.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void fetchListings()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <Link
            href="/dashboard/owner/add-equipment"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            <Plus size={19} />
            Add Listing
          </Link>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Close error"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <p>{success}</p>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{item.title}</p>
                  <h2 className={`mt-2 text-3xl font-bold ${item.color}`}>
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.bg}`}>
                  <Icon size={24} className={item.color} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-gray-900">Listing Management</h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredListings.length} of {listings.length} listings
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
              <Search size={18} className="text-gray-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search listings..."
                className="w-full bg-transparent text-sm outline-none sm:w-48"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3">
              <Filter size={17} className="text-gray-400" />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full bg-transparent py-2.5 text-sm text-gray-600 outline-none"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="active">Active</option>
                <option value="rejected">Rejected</option>
                <option value="sold">Sold</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4">Listing</th>
                <th className="px-5 py-4">Condition</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredListings.length > 0 ? (
                filteredListings.map((item) => {
                  const StatusIcon = statusIcons[item.status];

                  return (
                    <tr
                      key={item._id}
                      className="border-t border-gray-100 transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-orange-50 text-orange-500">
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

                          <div className="max-w-xs">
                            <p className="font-semibold text-gray-900">
                              {item.title}
                            </p>
                            <p className="mt-1 truncate text-xs text-gray-500">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {conditionLabels[item.condition]}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          ৳{item.price.toLocaleString("en-BD")}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-600">
                          <MapPin size={15} />
                          {item.location}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyles[item.status]}`}
                        >
                          <StatusIcon size={14} />
                          {item.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/listings/${item._id}`}
                            aria-label="View listing"
                            title="View listing"
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                          >
                            <Eye size={17} />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            aria-label="Edit listing"
                            title="Edit listing"
                            className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item._id, item.title)}
                            disabled={deletingId === item._id}
                            aria-label="Delete listing"
                            title="Delete listing"
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingId === item._id ? (
                              <RefreshCw size={17} className="animate-spin" />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Package size={40} className="mx-auto text-gray-300" />

                    <h3 className="mt-4 font-bold text-gray-900">
                      No Listings Found
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      {search || statusFilter !== "all"
                        ? "Try changing your search or filters."
                        : "Add a listing to see your products here."}
                    </p>

                    {!search && statusFilter === "all" && (
                      <Link
                        href="/dashboard/owner/add-equipment"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                      >
                        Add Listing
                        <ArrowUpRight size={17} />
                      </Link>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {editingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Edit Listing
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Update your product information.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseEdit}
                disabled={saving}
                aria-label="Close edit form"
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Listing Title *
                </label>
                <input
                  required
                  minLength={2}
                  value={formData.title}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      title: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Category ID *
                </label>
                <input
                  required
                  value={formData.categoryId}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      categoryId: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Keep the existing category ID unless you intend to change the category.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Condition *
                  </label>
                  <select
                    required
                    value={formData.condition}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        condition: event.target.value as ListingCondition,
                      }))
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500"
                  >
                    <option value="new">New</option>
                    <option value="like-new">Like New</option>
                    <option value="used">Used</option>
                    <option value="refurbished">Refurbished</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Selling Price (৳) *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={formData.price}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        price: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Location *
                </label>
                <input
                  required
                  value={formData.location}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      location: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Image URLs * (one URL per line, maximum 10)
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.images}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      images: event.target.value,
                    }))
                  }
                  placeholder={"https://example.com/image-1.jpg\nhttps://example.com/image-2.jpg"}
                  className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description *
                </label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCloseEdit}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
