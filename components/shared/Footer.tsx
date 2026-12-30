
import Link from "next/link";
import {
  Mail,
  MapPin,
  Phone,
  ArrowRight,
  ShoppingBag,
  Repeat2,
  ShieldCheck,
  Heart,
} from "lucide-react";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Listings", href: "/all-equipment" },
  { name: "How It Works", href: "/#how-it-works" },
  { name: "About Us", href: "/#about" },
  { name: "Contact", href: "/#contact" },
];

const marketplaceFeatures = [
  {
    icon: ShoppingBag,
    title: "Buy Pre-Owned Products",
    description: "Discover great deals on quality products.",
  },
  {
    icon: Repeat2,
    title: "Sell Your Products",
    description: "Give your unused items a new home.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Marketplace",
    description: "Enjoy a safer community marketplace.",
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-background text-foreground transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand Information */}
          <div>
            <Link
              href="/"
              aria-label="BazarLoop Home"
              className="group mb-5 inline-flex items-center gap-2 transition-transform duration-300 hover:scale-[1.03]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
                <ShoppingBag size={27} strokeWidth={2.2} />
              </div>

              <div>
                <span className="block text-2xl font-black tracking-tight text-foreground">
                  Bazar<span className="text-primary">Loop</span>
                </span>

                <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground">
                  BUY • SELL • REPEAT
                </span>
              </div>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-muted-foreground">
              BazarLoop is your community marketplace for buying
              and selling pre-owned products. Discover great deals,
              sell unused items, and make shopping more sustainable.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-xs font-semibold text-foreground">
              <Heart size={15} className="text-primary" />
              Give Products a Second Life
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-lg font-bold text-foreground">
              Quick Links
            </h3>

            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Marketplace Features */}
          <div>
            <h3 className="mb-6 text-lg font-bold text-foreground">
              Our Marketplace
            </h3>

            <ul className="space-y-5">
              {marketplaceFeatures.map((feature) => {
                const Icon = feature.icon;

                return (
                  <li
                    key={feature.title}
                    className="flex items-start gap-3"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                      <Icon size={18} />
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-foreground">
                        {feature.title}
                      </h4>

                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {feature.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="mb-6 text-lg font-bold text-foreground">
              Contact Us
            </h3>

            <ul className="space-y-5">
              <li className="flex items-start gap-3">
                <MapPin
                  className="mt-1 shrink-0 text-primary"
                  size={18}
                />

                <span className="text-sm leading-6 text-muted-foreground">
                  Bangladesh
                </span>
              </li>

              <li className="flex items-center gap-3">
                <Mail
                  className="shrink-0 text-primary"
                  size={18}
                />

                <span className="text-sm text-muted-foreground">
                  Email information coming soon
                </span>
              </li>

              <li className="flex items-center gap-3">
                <Phone
                  className="shrink-0 text-primary"
                  size={18}
                />

                <span className="text-sm text-muted-foreground">
                  Contact information coming soon
                </span>
              </li>
            </ul>

            <Link
              href="/all-equipment"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-foreground"
            >
              Explore Marketplace
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} BazarLoop. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-primary"
            >
              Privacy Policy
            </Link>

            <Link
              href="/terms"
              className="transition-colors hover:text-primary"
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
