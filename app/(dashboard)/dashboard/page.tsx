
"use client";

import Link from "next/link";
import {
  Package,
  Heart,
  ArrowUpRight,
  PlusCircle,
  ClipboardList,
  UserRound,
  Users,
  Settings,
  ShieldCheck,
  Clock,
  CalendarCheck,
  Store,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface DashboardStat {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  color: string;
}

interface DashboardAction {
  title: string;
  description: string;
  href: string;
  icon: React.ElementType;
}

const userStats: DashboardStat[] = [
  {
    title: "My Orders",
    value: "0",
    description: "Your marketplace orders",
    icon: Package,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Wishlist",
    value: "0",
    description: "Your saved listings",
    icon: Heart,
    color: "bg-pink-50 text-pink-600",
  },
  {
    title: "Pending Orders",
    value: "0",
    description: "Orders awaiting confirmation",
    icon: Clock,
    color: "bg-orange-50 text-orange-600",
  },
  {
    title: "Delivered Orders",
    value: "0",
    description: "Successfully delivered orders",
    icon: CalendarCheck,
    color: "bg-green-50 text-green-600",
  },
];

const sellerStats: DashboardStat[] = [
  {
    title: "My Listings",
    value: "0",
    description: "Your marketplace listings",
    icon: Package,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Pending Listings",
    value: "0",
    description: "Waiting for admin approval",
    icon: Clock,
    color: "bg-orange-50 text-orange-600",
  },
  {
    title: "Sold Items",
    value: "0",
    description: "Successfully sold listings",
    icon: CalendarCheck,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Wishlist",
    value: "0",
    description: "Your saved listings",
    icon: Heart,
    color: "bg-pink-50 text-pink-600",
  },
];

const adminStats: DashboardStat[] = [
  {
    title: "Total Users",
    value: "0",
    description: "Registered platform users",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Pending Listings",
    value: "0",
    description: "Waiting for approval",
    icon: Clock,
    color: "bg-orange-50 text-orange-600",
  },
  {
    title: "Total Listings",
    value: "0",
    description: "Marketplace listings",
    icon: Package,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Total Orders",
    value: "0",
    description: "Marketplace orders",
    icon: CalendarCheck,
    color: "bg-purple-50 text-purple-600",
  },
];

const userActions: DashboardAction[] = [
  {
    title: "Browse Listings",
    description: "Discover pre-owned products.",
    href: "/all-equipment",
    icon: Package,
  },
  {
    title: "My Orders",
    description: "View and manage your orders.",
    href: "/dashboard/my-rentals",
    icon: ClipboardList,
  },
  {
    title: "My Wishlist",
    description: "Check your saved listings.",
    href: "/dashboard/favorites",
    icon: Heart,
  },
  {
    title: "My Profile",
    description: "Manage your account information.",
    href: "/dashboard/profile",
    icon: UserRound,
  },
  {
    title: "Become a Seller",
    description: "Apply for a seller account and start selling products.",
    href: "/dashboard/become-seller",
    icon: Store,
  },
];

const sellerActions: DashboardAction[] = [
  {
    title: "Add Listing",
    description: "List a product for sale.",
    href: "/dashboard/owner/add-equipment",
    icon: PlusCircle,
  },
  {
    title: "My Listings",
    description: "Manage your listed products.",
    href: "/dashboard/owner/my-equipment",
    icon: Package,
  },
  {
    title: "My Profile",
    description: "Manage your account information.",
    href: "/dashboard/profile",
    icon: UserRound,
  },
];

const adminActions: DashboardAction[] = [
  {
    title: "Manage Users",
    description: "View and manage platform users.",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    title: "Manage Listings",
    description: "Review and approve listings.",
    href: "/dashboard/admin/equipment",
    icon: Package,
  },
  {
    title: "Seller Applications",
    description: "Review seller applications.",
    href: "/dashboard/admin/seller-applications",
    icon: ClipboardList,
  },
  {
    title: "Analytics",
    description: "View platform performance.",
    href: "/dashboard/admin/analytics",
    icon: Settings,
  },
];

export default function DashboardPage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />
      </div>
    );
  }

  const role = session?.user?.role;
  const isSeller = role === "seller";
  const isAdmin = role === "admin";

  const dashboardTitle = isAdmin
    ? "Admin Dashboard"
    : isSeller
      ? "Seller Dashboard"
      : "User Dashboard";

  const welcomeDescription = isAdmin
    ? "Manage users, listings, seller applications, and the Bechedaw marketplace."
    : isSeller
      ? "Manage your listings and track your marketplace activity."
      : "Discover products, manage your orders, and keep your wishlist organized.";

  const stats = isAdmin
    ? adminStats
    : isSeller
      ? sellerStats
      : userStats;

  const quickActions = isAdmin
    ? adminActions
    : isSeller
      ? sellerActions
      : userActions;

  const activityDescription = isAdmin
    ? "Platform activities and updates will appear here."
    : isSeller
      ? "Your latest listing activities will appear here."
      : "Your latest marketplace activities will appear here.";

  const ActivityIcon = isAdmin
    ? ShieldCheck
    : isSeller
      ? Package
      : CalendarCheck;

  const primaryHref = isAdmin
    ? "/dashboard/admin/users"
    : isSeller
      ? "/dashboard/owner/add-equipment"
      : "/all-equipment";

  const primaryLabel = isAdmin
    ? "Manage Platform"
    : isSeller
      ? "Add Listing"
      : "Browse Listings";

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="flex flex-col justify-between gap-5 rounded-2xl bg-gray-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="mb-2 text-sm font-medium text-orange-400">
            BECHEDAW {dashboardTitle.toUpperCase()}
          </p>

          <h2 className="text-2xl font-bold sm:text-3xl">
            Welcome to Your {dashboardTitle}!
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
            {welcomeDescription}
          </p>
        </div>

        <Link
          href={primaryHref}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
        >
          {primaryLabel}
          <ArrowUpRight size={18} />
        </Link>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold">Overview</h2>
          <p className="mt-1 text-sm text-gray-500">
            {isAdmin
              ? "Your platform statistics at a glance."
              : isSeller
                ? "Your listing activity at a glance."
                : "Your marketplace activity at a glance."}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                  <ArrowUpRight size={19} className="text-gray-400" />
                </div>

                <p className="mt-5 text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                <h3 className="mt-1 text-3xl font-bold">
                  {stat.value}
                </h3>

                <p className="mt-2 text-xs text-gray-500">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold">Quick Actions</h2>
          <p className="mt-1 text-sm text-gray-500">
            Quickly access your important pages.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600 transition group-hover:bg-orange-500 group-hover:text-white">
                  <Icon size={22} />
                </div>

                <h3 className="mt-4 font-bold">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {action.description}
                </p>

                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-orange-600">
                  Open page
                  <ArrowUpRight size={16} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold">Recent Activities</h2>
            <p className="mt-1 text-sm text-gray-500">
              {activityDescription}
            </p>
          </div>

          <Link
            href={
              isAdmin
                ? "/dashboard/admin/equipment"
                : isSeller
                  ? "/dashboard/owner/my-equipment"
                  : "/dashboard/favorites"
            }
            className="inline-flex items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            View All
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-500">
            <ActivityIcon size={30} />
          </div>

          <h3 className="mt-4 font-semibold">No Activities Yet</h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
            Your recent marketplace activities will appear here once you start using Bechedaw.
          </p>
        </div>
      </section>
    </div>
  );
}
