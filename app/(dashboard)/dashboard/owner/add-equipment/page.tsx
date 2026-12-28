
"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  PackagePlus,
  ImagePlus,
  ArrowLeft,
  Save,
  Info,

  Loader2,
  Trash2,
} from "lucide-react";

import {
  createListing,
  uploadListingImage,
  type CreateListingData,
  type ListingCondition,
} from "@/services/listing.service";
import { useCategories } from "@/hooks/use-categories";
import { useAuth } from "@/hooks/use-auth";

const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const initialFormData = {
  title: "",
  categoryId: "",
  price: "",
  condition: "used" as ListingCondition,
  location: "",
  description: "",
};

export default function AddListingPage() {
  const router = useRouter();
  const { isSeller, loading: authLoading } = useAuth();

  const {
    categories,
    loading: categoriesLoading,
    error: categoryError,
  } = useCategories();

  const [formData, setFormData] = useState(initialFormData);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // SELLER ACCESS
  // ==========================================

useEffect(() => {
  if (!authLoading && !isSeller) {
    router.replace("/dashboard");
  }
}, [authLoading, isSeller, router]);

  // ==========================================
  // CLEANUP IMAGE PREVIEWS
  // ==========================================

  useEffect(() => {
    return () => {
      imagePreviews.forEach((preview) => {
        URL.revokeObjectURL(preview);
      });
    };
  }, [imagePreviews]);

  // ==========================================
  // HANDLE INPUT CHANGES
  // ==========================================

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // ==========================================
  // HANDLE IMAGE SELECTION
  // ==========================================

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(event.target.files ?? []);

    event.target.value = "";

    if (selectedFiles.length === 0) return;

    setError("");
    setSuccess("");

    if (imageFiles.length + selectedFiles.length > MAX_IMAGES) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    for (const file of selectedFiles) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        setError("Only JPEG, PNG, WebP and GIF images are allowed.");
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name} exceeds the 5 MB size limit.`);
        return;
      }
    }

    const newPreviews = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setImageFiles((previous) => [...previous, ...selectedFiles]);
    setImagePreviews((previous) => [...previous, ...newPreviews]);
  };

  // ==========================================
  // REMOVE IMAGE
  // ==========================================

  const handleRemoveImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]);

    setImageFiles((previous) =>
      previous.filter((_, currentIndex) => currentIndex !== index)
    );

    setImagePreviews((previous) =>
      previous.filter((_, currentIndex) => currentIndex !== index)
    );
  };

  // ==========================================
  // RESET FORM
  // ==========================================

  const handleReset = () => {
    imagePreviews.forEach((preview) => {
      URL.revokeObjectURL(preview);
    });

    setFormData(initialFormData);
    setImageFiles([]);
    setImagePreviews([]);
    setError("");
    setSuccess("");
  };

  // ==========================================
  // SUBMIT LISTING
  // ==========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!isSeller) {
      setError("Only approved sellers can create listings.");
      return;
    }

    if (!formData.categoryId) {
      setError("Please select a category.");
      return;
    }

    if (imageFiles.length === 0) {
      setError("Please upload at least one listing image.");
      return;
    }

    const price = Number(formData.price);

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid selling price.");
      return;
    }

    if (formData.title.trim().length < 2) {
      setError("Listing title must contain at least 2 characters.");
      return;
    }

    if (formData.description.trim().length < 10) {
      setError("Description must contain at least 10 characters.");
      return;
    }

    try {
      setLoading(true);

      // Step 1: Upload all selected images
      const imageUrls: string[] = [];

      for (const image of imageFiles) {
        const imageUrl = await uploadListingImage(image);

        if (!imageUrl) {
          throw new Error(`Failed to upload ${image.name}.`);
        }

        imageUrls.push(imageUrl);
      }

      // Step 2: Prepare listing data
      const listingData: CreateListingData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        images: imageUrls,
        price,
        categoryId: formData.categoryId,
        condition: formData.condition,
        location: formData.location.trim(),
      };

      // Step 3: Create listing
      const response = await createListing(listingData);

      if (!response.success) {
        throw new Error(response.message || "Failed to create listing.");
      }

      setSuccess(
        "Listing submitted successfully! It is waiting for admin approval."
      );

      // Step 4: Redirect to My Listings
      window.setTimeout(() => {
        router.push("/dashboard/owner/my-equipment");
        router.refresh();
      }, 1200);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOADING / ACCESS STATE
  // ==========================================

  if (authLoading || !isSeller) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-orange-600" size={32} />
      </div>
    );
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Page Heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold tracking-wider text-orange-600 uppercase">
            Seller Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
            Add New Listing
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            List your pre-owned product and connect with potential buyers.
          </p>
        </div>

        <Link
          href="/dashboard/owner/my-equipment"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-secondary"
        >
          <ArrowLeft size={18} />
          My Listings
        </Link>
      </section>

      {/* Information Notice */}
      <section className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-900 dark:bg-blue-950/30">
        <Info size={21} className="mt-0.5 shrink-0 text-blue-600" />

        <div>
          <h3 className="font-semibold text-blue-900 dark:text-blue-300">
            Before Creating Your Listing
          </h3>

          <p className="mt-1 text-sm leading-6 text-blue-800/80 dark:text-blue-200/80">
            Provide accurate product details, a fair price and clear images.
            Your listing will remain pending until an administrator approves it.
          </p>
        </div>
      </section>

      {/* Listing Form */}
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="mb-7 flex items-center gap-3">
          <div className="rounded-xl bg-orange-100 p-3 text-orange-600 dark:bg-orange-950/40">
            <PackagePlus size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-foreground">
              Listing Information
            </h2>

            <p className="text-sm text-muted-foreground">
              Fill in your product details below.
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300"
          >
            {success}
          </div>
        )}

        {/* Category Error */}
        {categoryError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            Failed to load categories: {categoryError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Listing Title *
              </label>

              <input
                id="title"
                name="title"
                type="text"
                required
                minLength={2}
                maxLength={150}
                value={formData.title}
                onChange={handleChange}
                disabled={loading}
                placeholder="e.g. Samsung Galaxy Smartphone"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-orange-500 disabled:opacity-60"
              />
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="categoryId"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Category *
              </label>

              <select
                id="categoryId"
                name="categoryId"
                required
                value={formData.categoryId}
                onChange={handleChange}
                disabled={loading || categoriesLoading}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-orange-500 disabled:opacity-60"
              >
                <option value="">
                  {categoriesLoading ? "Loading categories..." : "Select Category"}
                </option>

                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>

              {!categoriesLoading && categories.length === 0 && (
                <p className="mt-1 text-xs text-red-600">
                  No active categories available.
                </p>
              )}
            </div>

            {/* Price */}
            <div>
              <label
                htmlFor="price"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Selling Price (৳) *
              </label>

              <input
                id="price"
                name="price"
                type="number"
                min="1"
                step="0.01"
                required
                value={formData.price}
                onChange={handleChange}
                disabled={loading}
                placeholder="e.g. 15000"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-orange-500 disabled:opacity-60"
              />
            </div>

            {/* Condition */}
            <div>
              <label
                htmlFor="condition"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Product Condition *
              </label>

              <select
                id="condition"
                name="condition"
                required
                value={formData.condition}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-orange-500 disabled:opacity-60"
              >
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </div>

            {/* Location */}
            <div className="sm:col-span-2">
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Location *
              </label>

              <input
                id="location"
                name="location"
                type="text"
                required
                maxLength={150}
                value={formData.location}
                onChange={handleChange}
                disabled={loading}
                placeholder="e.g. Mymensingh, Bangladesh"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-orange-500 disabled:opacity-60"
              />
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Product Description *
              </label>

              <textarea
                id="description"
                name="description"
                rows={5}
                required
                minLength={10}
                maxLength={5000}
                value={formData.description}
                onChange={handleChange}
                disabled={loading}
                placeholder="Describe the product, its features, usage history and any important details..."
                className="w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-orange-500 disabled:opacity-60"
              />
            </div>
          </div>

          {/* Image Upload */}
          <div className="border-t border-border pt-6">
            <h3 className="mb-2 font-bold text-foreground">
              Product Images *
            </h3>

            <p className="mb-4 text-sm text-muted-foreground">
              Upload 1–10 clear product images. Each image must be 5 MB or smaller.
            </p>

            <label
              htmlFor="listingImages"
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-secondary/40 px-5 py-10 text-center transition hover:border-orange-500 hover:bg-secondary"
            >
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-card text-orange-600 shadow-sm">
                <ImagePlus size={27} />
              </div>

              <span className="font-semibold text-foreground">
                Click to select product images
              </span>

              <span className="mt-2 text-xs text-muted-foreground">
                JPEG, PNG, WebP or GIF
              </span>

              <input
                id="listingImages"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                disabled={loading || imageFiles.length >= MAX_IMAGES}
                className="hidden"
                onChange={handleImageChange}
              />
            </label>

            {/* Image Previews */}
            {imageFiles.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {imagePreviews.map((preview, index) => (
                  <div
                    key={`${imageFiles[index].name}-${index}`}
                    className="group relative"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-secondary">
                      <Image
                        src={preview}
                        alt={`Product preview ${index + 1}`}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      disabled={loading}
                      aria-label={`Remove image ${index + 1}`}
                      className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow transition hover:bg-red-700 disabled:opacity-50"
                    >
                      <Trash2 size={15} />
                    </button>

                    <p className="mt-2 truncate text-xs text-muted-foreground">
                      {imageFiles[index].name}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-3 text-xs text-muted-foreground">
              {imageFiles.length} / {MAX_IMAGES} images selected
            </p>
          </div>

          {/* Submit Buttons */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-border pt-6 sm:flex-row">
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="rounded-xl border border-border px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reset Form
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                categoriesLoading ||
                categories.length === 0 ||
                imageFiles.length === 0
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Uploading & Submitting...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Submit Listing
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
