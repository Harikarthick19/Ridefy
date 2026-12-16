"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authService } from "@/features/auth/service";
import { useDemoStore } from "@/features/demo/demo-store";
import { getDefaultRouteForRole, useSessionStore } from "@/stores/session-store";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import type { UserRole } from "@/types/domain";
import { cn } from "@/lib/utils";

interface TopNavLink {
  label: string;
  href: string;
}

function getRoleLinks(role: UserRole, tenantSlug: string): TopNavLink[] {
  switch (role) {
    case "passenger":
      return [
        { label: "Book Ride", href: "/passenger/book" },
        { label: "My Trips", href: "/passenger/trips" },
        { label: "Profile", href: "/passenger/profile" },
        { label: "Help", href: "/passenger/complaints" },
      ];
    case "driver":
      return [
        { label: "Drive", href: "/driver/dashboard" },
        { label: "Requests", href: "/driver/requests" },
        { label: "Active Trip", href: "/driver/active-trip" },
        { label: "History", href: "/driver/history" },
        { label: "Profile", href: "/driver/profile" },
      ];
    case "dispatcher":
      return [
        { label: "Live Desk", href: "/dispatcher/dashboard" },
        { label: "Requests", href: "/dispatcher/requests" },
        { label: "Allocation", href: "/dispatcher/allocation" },
        { label: "Map", href: "/dispatcher/tracking" },
        { label: "Incidents", href: "/dispatcher/incidents" },
      ];
    case "company_admin":
      return [
        { label: "Overview", href: `/company/${tenantSlug}/dashboard` },
        { label: "Fleet", href: `/company/${tenantSlug}/vehicles` },
        { label: "Drivers", href: `/company/${tenantSlug}/drivers` },
        { label: "Bookings", href: `/company/${tenantSlug}/bookings` },
        { label: "Pricing & Brand", href: `/company/${tenantSlug}/settings` },
      ];
    case "super_admin":
      return [
        { label: "Overview", href: "/super-admin/dashboard" },
        { label: "Orgs", href: "/super-admin/organizations" },
        { label: "Analytics", href: "/super-admin/analytics" },
        { label: "Health", href: "/super-admin/system-health" },
      ];
  }
}

export function RidefyTopBar({ tenantSlug }: { tenantSlug?: string | null }) {
  const pathname = usePathname();
  const router = useRouter();

  const session = useSessionStore((s) => s.session);
  const clearSession = useSessionStore((s) => s.clearSession);
  const companies = useDemoStore((s) => s.companies);

  if (!session) return null;

  const activeSlug = tenantSlug ?? session.activeTenantSlug ?? "ravi-cabs";
  const activeCompany = companies.find((c) => c.slug === activeSlug) ?? companies[0];
  const links = getRoleLinks(session.activeRole, activeSlug);

  const handleSignOut = async () => {
    await authService.logout();
    clearSession();
    router.push("/login");
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-wrap items-center justify-between gap-2.5 px-3.5 pt-3.5 sm:px-5">
      {/* Left Brand Pill matching Ridefy.html */}
      <div className="pointer-events-auto flex items-baseline gap-2.5 rounded-full border border-[var(--line)] bg-[var(--card)] px-5 py-2.5 shadow-[0_6px_24px_rgba(19,33,28,0.1)]">
        <Link
          href={
            session.activeRole === "passenger"
              ? "/passenger/book"
              : getDefaultRouteForRole(session.activeRole, activeSlug)
          }
          className="font-serif-editorial text-[24px] font-bold italic leading-none tracking-[-0.02em] text-[var(--ink)]"
        >
          Ridefy
        </Link>
        <span className="text-xs text-[var(--muted)]">
          by <span className="font-medium text-[var(--ink)]">Sarbajira</span>
          {activeCompany?.name ? ` · ${activeCompany.name}` : ""}
        </span>
        {(session.activeRole === "company_admin" || session.activeRole === "super_admin") &&
          session.user.memberships.length > 1 && (
            <div className="hidden md:block">
              <CompanySwitcher tenantSlug={activeSlug} />
            </div>
          )}
      </div>

      {/* Right Role-Isolated Navigation Pill */}
      <div className="pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-[var(--line)] bg-[var(--card)] p-1.5 shadow-[0_6px_24px_rgba(19,33,28,0.1)]">
        <nav className="flex items-center gap-0.5" aria-label="Portal navigation">
          {links.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href === "/passenger/book" && pathname === "/passenger/tracking") ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition-colors duration-150",
                  isActive
                    ? "bg-[var(--acc)] text-[var(--on)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <span className="mx-1.5 h-5 w-px shrink-0 bg-[var(--line)]" aria-hidden="true" />

        <button
          type="button"
          onClick={handleSignOut}
          className="whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:bg-[var(--soft)] hover:text-[var(--ink)] cursor-pointer"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
