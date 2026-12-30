
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  Menu,
  X,
  Sun,
  Moon,
  Search,
  LayoutDashboard,
  LogIn,
  UserPlus,
  ChevronRight,
  ShoppingBag,
  Repeat2,
} from "lucide-react";
import { useTheme } from "next-themes";
import { authClient } from "@/lib/auth-client";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Listings", href: "/all-equipment" },
  { name: "About Us", href: "/#about" },
  { name: "How It Works", href: "/#how-it-works" },
  { name: "Contact", href: "/#contact" },
];

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function Navbar() {
  const pathname = usePathname();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const { resolvedTheme, setTheme } = useTheme();

  const { data: session, isPending } = authClient.useSession();
  const isLoggedIn = Boolean(session?.user);

  const isDark = mounted && resolvedTheme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const isActive = (href: string) => {
    if (href.includes("#")) return false;

    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const desktopLinkClass = (href: string) => `
    relative rounded-full px-4 py-2.5 text-sm font-semibold
    transition-all duration-300 ease-in-out
    ${
      isActive(href)
        ? "bg-primary text-primary-foreground shadow-md"
        : "text-foreground hover:bg-secondary hover:text-foreground"
    }
  `;

  const mobileLinkClass = (href: string) => `
    flex items-center justify-between rounded-xl px-4 py-3.5
    text-sm font-semibold transition-all duration-300
    ${
      isActive(href)
        ? "bg-primary text-primary-foreground shadow-md"
        : "text-foreground hover:bg-secondary hover:text-foreground"
    }
  `;

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 shadow-sm backdrop-blur-2xl transition-colors duration-300">
      <nav className="mx-auto flex h-[82px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">

        {/* BazarLoop Logo */}
        <Link
          href="/"
          aria-label="BazarLoop Home"
          className="group flex shrink-0 items-center gap-2 transition-transform duration-300 hover:scale-[1.03]"
          onClick={closeMenu}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
            <ShoppingBag size={25} strokeWidth={2.2} />
          </div>

          <div className="flex flex-col">
            <span className="text-2xl font-black tracking-tight text-foreground">
              Bazar<span className="text-primary">Loop</span>
            </span>
            <span className="text-[10px] font-semibold tracking-wider text-muted-foreground">
              BUY • SELL • REPEAT
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 rounded-full border border-border bg-card p-1.5 shadow-sm lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={desktopLinkClass(link.href)}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">

          {/* Search */}
          <Link
            href="/all-equipment"
            aria-label="Search listings"
            title="Search Listings"
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-all duration-300 hover:bg-secondary"
          >
            <Search size={19} />
          </Link>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              mounted
                ? `Switch to ${isDark ? "light" : "dark"} mode`
                : "Toggle theme"
            }
            title="Toggle Theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-all duration-300 hover:bg-secondary"
          >
            {mounted && isDark ? (
              <Sun size={19} />
            ) : (
              <Moon size={19} />
            )}
          </button>

          {/* Authentication */}
          {!isPending && (
            <>
              {isLoggedIn ? (
                <Link
                  href="/dashboard"
                  className="ml-2 flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:opacity-85 hover:shadow-lg"
                >
                  <LayoutDashboard size={17} />
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="ml-2 flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-foreground transition-all duration-300 hover:bg-secondary"
                  >
                    <LogIn size={17} />
                    Login
                  </Link>

                  <Link
                    href="/register"
                    className="flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:opacity-85 hover:shadow-lg"
                  >
                    <UserPlus size={17} />
                    Get Started
                    <ChevronRight size={16} />
                  </Link>
                </>
              )}
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">

          {/* Mobile Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              mounted
                ? `Switch to ${isDark ? "light" : "dark"} mode`
                : "Toggle theme"
            }
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-all duration-300 hover:bg-secondary"
          >
            {mounted && isDark ? (
              <Sun size={20} />
            ) : (
              <Moon size={20} />
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all duration-300 hover:opacity-85"
          >
            {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        id="mobile-navigation"
        className={`grid overflow-hidden transition-all duration-300 ease-in-out lg:hidden ${
          isMenuOpen
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0">
          <div className="border-t border-border bg-background px-4 pb-6 pt-4">

            {/* Mobile Navigation Links */}
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className={mobileLinkClass(link.href)}
                >
                  {link.name}
                  <ChevronRight size={16} className="opacity-50" />
                </Link>
              ))}
            </div>

            {/* Mobile Authentication */}
            {!isPending && (
              <div className="mt-4 border-t border-border pt-4">
                {isLoggedIn ? (
                  <Link
                    href="/dashboard"
                    onClick={closeMenu}
                    className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-md transition-all duration-300 hover:opacity-85"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/login"
                      onClick={closeMenu}
                      className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3.5 text-sm font-bold text-foreground transition-all duration-300 hover:bg-secondary"
                    >
                      <LogIn size={17} />
                      Login
                    </Link>

                    <Link
                      href="/register"
                      onClick={closeMenu}
                      className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-sm font-bold text-primary-foreground shadow-md transition-all duration-300 hover:opacity-85"
                    >
                      <UserPlus size={17} />
                      Register
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Explore Listings */}
            <Link
              href="/all-equipment"
              onClick={closeMenu}
              className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-3.5 text-sm font-bold text-foreground transition-all duration-300 hover:opacity-80"
            >
              <Repeat2 size={17} />
              Explore All Listings
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
