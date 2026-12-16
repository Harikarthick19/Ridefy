"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const SA_TABS = [
  { label: "Overview", href: "/super-admin/dashboard" },
  { label: "Organizations", href: "/super-admin/organizations" },
  { label: "Subscriptions", href: "/super-admin/subscriptions" },
  { label: "Analytics", href: "/super-admin/analytics" },
  { label: "System Health", href: "/super-admin/system-health" },
  { label: "Platform Users", href: "/super-admin/users" },
  { label: "Audit Logs", href: "/super-admin/audit-logs" },
  { label: "Support", href: "/super-admin/support" },
  { label: "Settings", href: "/super-admin/settings" },
];

export function SuperAdminSubNav() {
  const pathname = usePathname();
  return (
    <div className="mb-7">
      <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[var(--muted)]">
        Sarbajira Software Systems
      </p>
      <h1 className="mt-1 font-serif-editorial text-[38px] sm:text-[46px] font-medium leading-none tracking-[-0.03em] text-[var(--ink)]">
        Platform Studio
      </h1>
      <nav
        aria-label="Platform governance sections"
        className="mt-6 flex items-center gap-5 overflow-x-auto border-b border-[var(--line)]"
      >
        {SA_TABS.map((tab) => {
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
