
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

import {
  LayoutDashboard,
  Package,
  Heart,
  UserRound,
  PlusCircle,
  ClipboardList,
  Users,
  LogOut,
  X,
  ChartNoAxesCombined,
  ShieldCheck,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

interface DashboardSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DashboardLink {
  name: string;
  href: string;
  icon: LucideIcon;
}

// USER LINKS
const userLinks: DashboardLink[] = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Orders", href: "/dashboard/my-rentals", icon: Package },
  { name: "Wishlist", href: "/dashboard/favorites", icon: Heart },
  { name: "My Profile", href: "/dashboard/profile", icon: UserRound },
];

// SELLER LINKS
const sellerLinks: DashboardLink[] = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  {
    name: "Add Product",
    href: "/dashboard/owner/add-equipment",
    icon: PlusCircle,
  },
  {
    name: "My Listings",
    href: "/dashboard/owner/my-equipment",
    icon: Package,
  },
  { name: "My Profile", href: "/dashboard/profile", icon: UserRound },
];

// ADMIN LINKS
const adminLinks: DashboardLink[] = [
  {
    name: "Dashboard Overview",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
  },
  { name: "Manage Users", href: "/dashboard/admin/users", icon: Users },
  {
    name: "Manage Listings",
    href: "/dashboard/admin/equipment",
    icon: Package,
  },
  {
    name: "Seller Applications",
    href: "/dashboard/admin/seller-applications",
    icon: ClipboardList,
  },
  {
    name: "Analytics",
    href: "/dashboard/admin/analytics",
    icon: ChartNoAxesCombined,
  },
  { name: "My Profile", href: "/dashboard/profile", icon: UserRound },
];

export default function DashboardSidebar({
  isOpen,
  onClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = user?.role;

  const roleLabel =
    role === "admin"
      ? "Administrator"
      : role === "seller"
        ? "Seller"
        : role === "user"
          ? "User"
          : "Account";

  const activeLinks =
    role === "admin"
      ? adminLinks
      : role === "seller"
        ? sellerLinks
        : userLinks;

  const panelLabel =
    role === "admin"
      ? "Admin Panel"
      : role === "seller"
        ? "Seller Panel"
        : "User Panel";

  const renderLinks = (links: DashboardLink[]) =>
    links.map((link) => {
      const Icon = link.icon;

      const isActive =
        pathname === link.href ||
        (link.href !== "/dashboard" &&
          pathname.startsWith(`${link.href}/`));

      return (
        <Link
          key={link.href}
          href={link.href}
          onClick={onClose}
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
            isActive
              ? "bg-orange-500 text-white shadow-md"
              : "text-gray-600 hover:bg-orange-50 hover:text-orange-700"
          }`}
        >
          <Icon size={19} />
          <span>{link.name}</span>
        </Link>
      );
    });

  const handleLogout = async () => {
    try {
      const result = await authClient.signOut();

      if (result.error) {
        toast.error(result.error.message || "Logout failed!");
        return;
      }

      toast.success("Logged out successfully!");

      onClose();
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  if (isPending) {
    return (
      <aside className="hidden h-screen w-72 shrink-0 border-r border-gray-200 bg-gray-50 lg:block" />
    );
  }

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 shrink-0 flex-col border-r border-gray-200 bg-gray-50 transition-transform duration-300 lg:sticky lg:top-0 lg:z-20 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* MOBILE HEADER */}
        <div className="flex h-14 shrink-0 items-center justify-end border-b border-gray-200 px-4 lg:hidden">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-700 hover:bg-gray-100"
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        {/* USER PROFILE */}
        <div className="shrink-0 border-b border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-orange-100 bg-orange-50">
              {user?.image ? (
                <Image
                  src={user.image}
                  alt={user.name || "User profile"}
                  fill
                  sizes="56px"
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <UserRound size={27} className="text-orange-600" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-bold text-gray-900">
                {user?.name || "User"}
              </h3>

              <p className="truncate text-xs text-gray-500">
                {user?.email || "No email available"}
              </p>

              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-1 text-[10px] font-semibold text-orange-700">
                {role === "admin" ? (
                  <ShieldCheck size={11} />
                ) : (
                  <UserRound size={11} />
                )}
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          <div>
            <p className="mb-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-400">
              {panelLabel}
            </p>

            <div className="space-y-1">
              {renderLinks(activeLinks)}
            </div>
          </div>
        </nav>

        {/* LOGOUT */}
        <div className="shrink-0 border-t border-gray-200 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>

          <p className="mt-4 text-center text-xs text-gray-400">
            © 2026 BazarLoop
          </p>
        </div>
      </aside>
    </>
  );
}
