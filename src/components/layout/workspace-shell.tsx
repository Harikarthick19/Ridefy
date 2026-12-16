"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSessionStore } from "@/stores/session-store";
import { useDemoStore } from "@/features/demo/demo-store";
import { resolveSafeTenantAccent } from "@/lib/utils/branding";
import { RidefyTopBar } from "@/components/layout/ridefy-topbar";
import { PageLoadingSkeleton } from "@/components/shared/loading-skeleton";
import { DemoGpsTicker } from "@/components/maps/demo-gps-ticker";
import type { UserRole } from "@/types/domain";
import { cn } from "@/lib/utils";

interface WorkspaceShellProps {
  allowedRoles: UserRole[];
  headerTitle: string;
  tenantSlug?: string | null;
  children: React.ReactNode;
}

const FULL_BLEED_PATHS = [
  "/passenger/book",
  "/passenger/tracking",
  "/passenger/dashboard",
  "/dispatcher/dashboard",
];

export function WorkspaceShell({
  allowedRoles,
  tenantSlug,
  children,
}: WorkspaceShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const session = useSessionStore((s) => s.session);
  const hasHydrated = useSessionStore((s) => s.hasHydrated);
  const companies = useDemoStore((s) => s.companies);

  const isAuthorized = Boolean(session && allowedRoles.includes(session.activeRole));
  const hasTenantAccess = React.useMemo(() => {
    if (!session || !tenantSlug) return true;
    if (session.user.role === "super_admin") return true;
    return session.user.memberships.some((m) => m.tenantSlug === tenantSlug);
  }, [session, tenantSlug]);

  React.useEffect(() => {
    if (!hasHydrated) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    if (!allowedRoles.includes(session.activeRole) || !hasTenantAccess) {
      router.replace("/unauthorized");
    }
  }, [hasHydrated, session, allowedRoles, hasTenantAccess, router]);

  if (!hasHydrated || !session || !isAuthorized || !hasTenantAccess) {
    return (
      <div className="mx-auto max-w-[1060px] px-6 pt-24 pb-16">
        <PageLoadingSkeleton cards={4} />
      </div>
    );
  }

  const effectiveSlug = tenantSlug ?? session.activeTenantSlug ?? "ravi-cabs";
  const activeCompany = companies.find((c) => c.slug === effectiveSlug);
  const tenantAccent = resolveSafeTenantAccent(activeCompany?.accentColor);
  const isFullBleed = FULL_BLEED_PATHS.some((p) => pathname === p);

  return (
    <div
      className="min-h-screen bg-[var(--paper)] text-[var(--ink)]"
      style={
        {
          "--acc": tenantAccent,
          "--on": "#f4f1ea",
        } as React.CSSProperties
      }
    >
      <DemoGpsTicker />
      <RidefyTopBar tenantSlug={effectiveSlug} />
      <main
        className={cn(
          isFullBleed
            ? "min-h-screen w-full"
            : "mx-auto w-full max-w-[1080px] px-4 pt-24 pb-16 sm:px-6 sm:pt-28"
        )}
      >
        {children}
      </main>
    </div>
  );
}
