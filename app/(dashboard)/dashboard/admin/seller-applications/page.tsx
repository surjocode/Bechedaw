
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getAllSellerApplications,
  approveSellerApplication,
  rejectSellerApplication,
} from "@/services/seller-application.service";
import type {
  SellerApplication,
  SellerApplicationStatus,
} from "@/services/seller-application.service";

export default function SellerApplicationsPage() {
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [status, setStatus] = useState<
    "all" | SellerApplicationStatus
  >("all");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllSellerApplications(
        status === "all" ? undefined : status
      );

      setApplications(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load seller applications."
      );
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
  let cancelled = false;

  const loadApplications = async () => {
    try {
      const response = await getAllSellerApplications(
        status === "all" ? undefined : status
      );

      if (!cancelled) {
        setApplications(response.data);
        setError("");
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load seller applications."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  void loadApplications();

  return () => {
    cancelled = true;
  };
}, [status]);

  const handleAction = async (
    id: string,
    action: "approve" | "reject"
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} this seller application?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(id);
      setError("");
      setMessage("");

      if (action === "approve") {
        await approveSellerApplication(id);
        setMessage("Seller application approved successfully.");
      } else {
        await rejectSellerApplication(id);
        setMessage("Seller application rejected successfully.");
      }

      await fetchApplications();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Failed to ${action} seller application.`
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <main className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Seller Applications
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Review and manage seller registration requests.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "approved", "rejected"] as const).map(
          (item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStatus(item)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                status === item
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              {item === "all" ? "All Applications" : item}
            </button>
          )
        )}
      </div>

      {message && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
          {message}
        </p>
      )}

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      {loading ? (
        <div className="py-12 text-center text-gray-500">
          Loading seller applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
          <h2 className="font-semibold text-gray-800 dark:text-white">
            No applications found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            There are no {status === "all" ? "" : `${status} `}
            seller applications.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <article
              key={application._id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {application.businessName}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {application.user?.name || "Unknown applicant"}
                    {" · "}
                    {application.user?.email || "No email"}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    application.status === "approved"
                      ? "bg-green-100 text-green-700"
                      : application.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {application.status}
                </span>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-300">
                {application.businessDescription}
              </p>

              <div className="mt-4 space-y-1 text-sm text-gray-500">
                <p>
                  <span className="font-medium">Phone:</span>{" "}
                  {application.user?.phone || "Not provided"}
                </p>
                <p>
                  <span className="font-medium">Document:</span>{" "}
                  {application.nidOrDocument}
                </p>
                <p>
                  <span className="font-medium">Applied:</span>{" "}
                  {new Date(application.createdAt).toLocaleDateString()}
                </p>
              </div>

              {application.status === "pending" && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={processingId !== null}
                    onClick={() =>
                      void handleAction(application._id, "approve")
                    }
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {processingId === application._id
                      ? "Processing..."
                      : "Approve"}
                  </button>

                  <button
                    type="button"
                    disabled={processingId !== null}
                    onClick={() =>
                      void handleAction(application._id, "reject")
                    }
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => void fetchApplications()}
        disabled={loading}
        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
      >
        Refresh Applications
      </button>
    </main>
  );
}
