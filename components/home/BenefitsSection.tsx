
"use client";

import { motion } from "framer-motion";
import {
  ShieldCheck,
  Wallet,
  Search,
  BadgeCheck,
  Headphones,
  Recycle,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Safe & Secure Shopping",
    description:
      "Enjoy a safer marketplace experience with trusted sellers and secure transaction processes.",
  },
  {
    icon: Wallet,
    title: "Affordable Deals",
    description:
      "Discover quality pre-owned products at budget-friendly prices and save more on every purchase.",
  },
  {
    icon: Search,
    title: "Easy Product Discovery",
    description:
      "Find the products you need with convenient browsing, categories, filters, and search options.",
  },
  {
    icon: BadgeCheck,
    title: "Trusted Sellers",
    description:
      "Connect with verified sellers and explore product listings with greater confidence.",
  },
  {
    icon: Headphones,
    title: "Community Support",
    description:
      "Get help and assistance whenever you need support during your buying and selling journey.",
  },
  {
    icon: Recycle,
    title: "Sustainable Shopping",
    description:
      "Give pre-owned products a second life, reduce waste, and make more responsible shopping choices.",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut" as const,
    },
  },
};

export default function BenefitsSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-background px-5 py-20 transition-colors duration-300 sm:px-6 lg:px-8 lg:py-24"
    >
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-secondary/70 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-muted/70 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2 text-sm font-semibold text-foreground">
            <Sparkles size={16} />
            Why Choose BazarLoop?
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Everything You Need,
            <span className="mt-2 block text-muted-foreground">
              All in One Marketplace
            </span>
          </h2>

          <p className="mt-5 text-base leading-8 text-muted-foreground sm:text-lg">
            We make buying and selling pre-owned products simple,
            affordable, and convenient. Discover great deals,
            connect with trusted sellers, and give products a second life.
          </p>
        </motion.div>

        {/* Benefits Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.div
                key={benefit.title}
                variants={itemVariants}
                className="group relative"
              >
                <div className="relative flex h-full min-h-[270px] flex-col overflow-hidden rounded-3xl border border-border bg-card p-7 transition-all duration-300 hover:-translate-y-2 hover:border-ring hover:shadow-xl sm:p-8">

                  {/* Decorative Number */}
                  <span className="absolute -right-2 -top-5 text-8xl font-black text-foreground/[0.04] transition-colors duration-300 group-hover:text-foreground/[0.09]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {/* Icon */}
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md transition-all duration-300 group-hover:rotate-3 group-hover:bg-secondary group-hover:text-foreground">
                    <Icon size={29} strokeWidth={1.8} />
                  </div>

                  {/* Content */}
                  <h3 className="relative mt-7 text-xl font-bold text-foreground transition-colors duration-300 group-hover:text-muted-foreground">
                    {benefit.title}
                  </h3>

                  <p className="relative mt-3 text-sm leading-7 text-muted-foreground">
                    {benefit.description}
                  </p>

                  {/* Bottom Label */}
                  <div className="mt-auto flex items-center justify-between pt-7">
                    <span className="text-xs font-bold tracking-widest text-muted-foreground">
                      BENEFIT {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-foreground transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                      <ArrowUpRight size={17} />
                    </span>
                  </div>

                  {/* Bottom Accent */}
                  <div className="absolute bottom-0 left-0 h-1 w-0 rounded-full bg-foreground transition-all duration-500 group-hover:w-full" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-14 text-center"
        >
          <p className="text-sm font-medium text-muted-foreground">
            Buy smarter. Sell easier. Make every product count.
          </p>

          <p className="mt-2 text-lg font-extrabold text-foreground">
            That&apos;s the BazarLoop experience.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
