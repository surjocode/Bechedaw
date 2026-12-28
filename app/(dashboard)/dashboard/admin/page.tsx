
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Package,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  Loader2,
  AlertCircle,
  ArrowUpRight,
  ShieldCheck,
  UserCheck,
  ShoppingBag,
} from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { getAdminStats } from "@/services/admin.service";
import type { AdminStats } from "@/services/admin.service";

function getStatValue(stats: AdminStats | null, key: string): number {
  const value = stats?.[key];
  return typeof value === "number" ? value : 0;
}

export default function AdminDashboardPage() {
  const { loading: authLoading, isAuthenticated, isAdmin } = useAuth();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminStats();

      if (!response.success) {
        throw new Error(response.message || "Failed to load dashboard data.");
      }

      setStats(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !isAdmin) {
      void Promise.resolve().then(() => setLoading(false));
      return;
    }

    let isActive = true;

    void Promise.resolve().then(() => {
      if (isActive) {
        void fetchDashboardData();
      }
    });

    return () => {
      isActive = false;
    };
  }, [authLoading, isAuthenticated, isAdmin, fetchDashboardData]);

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-orange-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-red-500" />
        <h2 className="mt-3 text-lg font-bold text-gray-900">
          Access Denied
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Only administrators can access this dashboard.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  const totalUsers = getStatValue(stats, "totalUsers");
  const totalSellers = getStatValue(stats, "totalSellers");
  const totalBannedUsers = getStatValue(stats, "totalBannedUsers");

  const totalApplications = getStatValue(stats, "totalSellerApplications");
  const pendingApplications = getStatValue(
    stats,
    "pendingSellerApplications",
  );
  const approvedApplications = getStatValue(
    stats,
    "approvedSellerApplications",
  );
  const rejectedApplications = getStatValue(
    stats,
    "rejectedSellerApplications",
  );

  const totalListings = getStatValue(stats, "totalListings");
  const pendingListings = getStatValue(stats, "pendingListings");
  const approvedListings = getStatValue(stats, "approvedListings");
  const rejectedListings = getStatValue(stats, "rejectedListings");
  const soldListings = getStatValue(stats, "soldListings");
  const totalOrders = getStatValue(stats, "totalOrders");

  const statCards = [
    {
      title: "Total Users",
      value: totalUsers,
      description: `${totalSellers} approved sellers`,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Listings",
      value: totalListings,
      description: "All marketplace listings",
      icon: Package,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Pending Listings",
      value: pendingListings,
      description: "Waiting for admin approval",
      icon: Clock,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "Total Orders",
      value: totalOrders,
      description: "All marketplace orders",
      icon: ShoppingBag,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Seller Applications",
      value: totalApplications,
      description: `${pendingApplications} waiting for review`,
      icon: UserCheck,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Approved Listings",
      value: approvedListings,
      description: "Public marketplace listings",
      icon: CheckCircle,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Sold Listings",
      value: soldListings,
      description: "Successfully sold items",
      icon: ShoppingBag,
      color: "bg-teal-100 text-teal-600",
    },
    {
      title: "Banned Users",
      value: totalBannedUsers,
      description: "Users restricted by admin",
      icon: ShieldCheck,
      color: "bg-red-100 text-red-600",
    },
  ];

  const listingStatuses = [
    {
      label: "Approved",
      value: approvedListings,
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
    },
    {
      label: "Pending",
      value: pendingListings,
      color: "bg-amber-500",
      textColor: "text-amber-600",
    },
    {
      label: "Rejected",
      value: rejectedListings,
      color: "bg-red-500",
      textColor: "text-red-600",
    },
    {
      label: "Sold",
      value: soldListings,
      color: "bg-blue-500",
      textColor: "text-blue-600",
    },
  ];

  const applicationStatuses = [
    {
      label: "Approved",
      value: approvedApplications,
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
    },
    {
      label: "Pending",
      value: pendingApplications,
      color: "bg-amber-500",
      textColor: "text-amber-600",
    },
    {
      label: "Rejected",
      value: rejectedApplications,
      color: "bg-red-500",
      textColor: "text-red-600",
    },
  ];

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-orange-600">
            Bechedaw Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Monitor users, seller applications, listings and orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchDashboardData()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-gradient-to-br from-orange-600 to-orange-700 p-6 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-100">Marketplace Listings</p>
              <h2 className="mt-3 text-3xl font-bold">
                {totalListings.toLocaleString()}
              </h2>
              <p className="mt-2 text-xs text-orange-100">
                {approvedListings} approved and publicly visible
              </p>
            </div>
            <div className="rounded-xl bg-white/15 p-3">
              <Package className="h-7 w-7" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Seller Community</p>
              <h2 className="mt-3 text-3xl font-bold text-gray-900">
                {totalSellers.toLocaleString()}
              </h2>
              <p className="mt-2 text-xs text-gray-500">
                Approved sellers on Bechedaw
              </p>
            </div>
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <UserCheck className="h-7 w-7" />
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            Platform Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Key statistics from your marketplace.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {stat.title}
                    </p>
                    <h3 className="mt-3 text-3xl font-bold text-gray-900">
                      {stat.value.toLocaleString()}
                    </h3>
                  </div>
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-3 text-xs text-gray-500">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Listing Moderation
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Overview of marketplace listing statuses.
          </p>

          <div className="mt-6 space-y-5">
            {listingStatuses.map((item) => {
              const percentage = totalListings
                ? (item.value / totalListings) * 100
                : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className={`text-sm font-semibold ${item.textColor}`}>
                      {item.label}
                    </span>
                    <span className="text-sm font-bold text-gray-700">
                      {item.value} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <Link
            href="/dashboard/admin/equipment"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            Manage Listings
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Seller Applications
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Overview of seller application decisions.
          </p>

          <div className="mt-6 space-y-5">
            {applicationStatuses.map((item) => {
              const percentage = totalApplications
                ? (item.value / totalApplications) * 100
                : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className={`text-sm font-semibold ${item.textColor}`}>
                      {item.label}
                    </span>
                    <span className="text-sm font-bold text-gray-700">
                      {item.value} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <Link
            href="/dashboard/admin/seller-applications"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            Review Applications
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-gray-50 p-6">
        <h2 className="text-lg font-bold text-gray-900">Quick Actions</h2>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/dashboard/admin/users"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-100"
          >
            <Users className="h-4 w-4" />
            Manage Users
          </Link>

          <Link
            href="/dashboard/admin/equipment"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-100"
          >
            <Package className="h-4 w-4" />
            Manage Listings
          </Link>

          <Link
            href="/dashboard/admin/seller-applications"
            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
          >
            <UserCheck className="h-4 w-4" />
            Review Sellers
          </Link>
        </div>
      </section>
    </div>
  );
}
