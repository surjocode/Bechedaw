
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Store,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import { submitSellerApplication } from "@/services/user.service";
import { authClient } from "@/lib/auth-client";

type SellerStatus = "pending" | "approved" | "rejected";

export default function BecomeSellerPage() {
  const { data: session, isPending } = authClient.useSession();

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const role = session?.user?.role;

  const sellerStatus = session?.user
    ? (
        session.user as {
          sellerStatus?: SellerStatus;
        }
      ).sellerStatus
    : undefined;

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (businessName.trim().length < 2) {
      setError("Business name must contain at least 2 characters.");
      return;
    }

    if (businessName.trim().length > 100) {
      setError("Business name cannot exceed 100 characters.");
      return;
    }

    if (businessDescription.trim().length < 20) {
      setError("Business description must contain at least 20 characters.");
      return;
    }

    if (businessDescription.trim().length > 1000) {
      setError("Business description cannot exceed 1000 characters.");
      return;
    }

    if (!nidOrDocument.trim()) {
      setError("Please provide your NID or document reference.");
      return;
    }

    setLoading(true);

    try {
      const response = await submitSellerApplication({
        businessName: businessName.trim(),
        businessDescription: businessDescription.trim(),
        nidOrDocument: nidOrDocument.trim(),
      });

      setMessage(response.message);
      setSubmitted(true);

      setBusinessName("");
      setBusinessDescription("");
      setNidOrDocument("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to submit seller application."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold">Login Required</h1>
        <p className="mt-2 text-gray-600">
          Please log in to apply for a seller account.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Login
        </Link>
      </div>
    );
  }

  if (role === "admin") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold">Admin Account</h1>
        <p className="mt-2 text-gray-600">
          Admin accounts do not need seller approval.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  if (role === "seller") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-green-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle className="mx-auto text-green-600" size={48} />
        <h1 className="mt-4 text-2xl font-bold">You Are a Seller!</h1>
        <p className="mt-2 text-gray-600">
          Your seller account is active. You can now list your products.
        </p>
        <Link
          href="/dashboard/owner/add-equipment"
          className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Add Listing
        </Link>
      </div>
    );
  }

  if (submitted || sellerStatus === "pending") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-orange-200 bg-white p-8 text-center shadow-sm">
        <Clock className="mx-auto text-orange-500" size={48} />
        <h1 className="mt-4 text-2xl font-bold">
          Application Under Review
        </h1>
        <p className="mt-2 text-gray-600">
          {message ||
            "Your seller application is waiting for admin approval."}
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex rounded-xl border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  if (sellerStatus === "rejected") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <XCircle className="mx-auto text-red-500" size={48} />
        <h1 className="mt-4 text-2xl font-bold">
          Application Not Approved
        </h1>
        <p className="mt-2 text-gray-600">
          Your previous application was rejected. You can submit a new application.
        </p>
        <p className="mt-3 text-sm text-gray-500">
          Please review your business information before applying again.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-orange-600"
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>

      <div className="rounded-2xl bg-gray-900 p-7 text-white sm:p-9">
        <Store className="mb-4 text-orange-400" size={36} />

        <h1 className="text-2xl font-bold sm:text-3xl">
          Become a Seller
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
          Apply to become a seller on Bechedaw and start selling your
          pre-owned products. Your application will be reviewed by our
          admin team.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div>
          <label
            htmlFor="businessName"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Business Name
          </label>

          <input
            id="businessName"
            type="text"
            value={businessName}
            onChange={(event) => setBusinessName(event.target.value)}
            placeholder="Enter your business name"
            minLength={2}
            maxLength={100}
            required
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <div>
          <label
            htmlFor="businessDescription"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Business Description
          </label>

          <textarea
            id="businessDescription"
            value={businessDescription}
            onChange={(event) =>
              setBusinessDescription(event.target.value)
            }
            placeholder="Describe your business and the products you plan to sell..."
            minLength={20}
            maxLength={1000}
            rows={5}
            required
            className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {businessDescription.length}/1000
          </p>
        </div>

        <div>
          <label
            htmlFor="nidOrDocument"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            NID or Document Reference
          </label>

          <input
            id="nidOrDocument"
            type="text"
            value={nidOrDocument}
            onChange={(event) => setNidOrDocument(event.target.value)}
            placeholder="Enter your document reference"
            maxLength={2048}
            required
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Provide a secure reference to your identity document. Avoid
            entering sensitive document numbers directly.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Submitting Application..."
            : "Submit Seller Application"}
        </button>
      </form>
    </div>
  );
}
