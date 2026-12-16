"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDemoStore } from "@/features/demo/demo-store";
import { cn } from "@/lib/utils";

export function StudioSubNav({ tenantSlug }: { tenantSlug: string }) {
  const pathname = usePathname();
  const companies = useDemoStore((s) => s.companies);
  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];

  const tabs = [
    { label: "Overview", href: `/company/${tenantSlug}/dashboard` },
    { label: "Fleet", href: `/company/${tenantSlug}/vehicles` },
    { label: "Drivers", href: `/company/${tenantSlug}/drivers` },
    { label: "Passengers", href: `/company/${tenantSlug}/passengers` },
    { label: "Bookings", href: `/company/${tenantSlug}/bookings` },
    { label: "Allocation", href: `/company/${tenantSlug}/allocation` },
    { label: "Live Map", href: `/company/${tenantSlug}/tracking` },
    { label: "History", href: `/company/${tenantSlug}/history` },
    { label: "Complaints", href: `/company/${tenantSlug}/complaints` },
    { label: "SOS", href: `/company/${tenantSlug}/sos` },
    { label: "Analytics", href: `/company/${tenantSlug}/analytics` },
    { label: "Billing", href: `/company/${tenantSlug}/billing` },
    { label: "Pricing & Brand", href: `/company/${tenantSlug}/settings` },
    { label: "Setup Wizard", href: "/company/onboarding" },
  ];

  return (
    <div className="mb-7">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[var(--muted)]">
          Operator Studio · {tenantSlug}
        </p>
        <h1 className="mt-1 font-serif-editorial text-[38px] sm:text-[46px] font-medium leading-none tracking-[-0.03em] text-[var(--ink)]">
          {company?.name ?? tenantSlug}
        </h1>
      </div>

      <nav
        aria-label="Studio sections"
        className="mt-6 flex items-center gap-5 overflow-x-auto border-b border-[var(--line)]"
      >
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "whitespace-nowrap border-b-2 pb-3 text-[13.5px] font-semibold transition-colors -mb-px",
                active
                  ? "border-[var(--ink)] text-[var(--ink)]"
                  : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
