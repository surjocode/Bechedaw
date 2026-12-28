
"use client";

import { useSession, signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export function useAuth() {
  const { data: session, isPending, error } = useSession();
  const router = useRouter();

  const user = session?.user;
  const role = user?.role as
  | "renter"
  | "owner"
  | "user"
  | "seller"
  | "admin"
  | null
  | undefined;

  const logout = async () => {
    try {
      await signOut();
      router.push("/login");
      router.refresh();
    } catch (error: unknown) {
      console.error("Logout failed:", error);
      throw error;
    }
  };

  return {
    user,
    session,
    loading: isPending,
    error,
    isAuthenticated: Boolean(user),
    role,
    isUser: role === "user",
    isSeller: role === "seller",
    isAdmin: role === "admin",

    // Legacy compatibility
    isRenter: role === "renter",
    isOwner: role === "owner",

    logout,
  };
}
