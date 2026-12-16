"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, ChevronsUpDown, Building2 } from "lucide-react";
import { useSessionStore } from "@/stores/session-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function CompanySwitcher({ tenantSlug }: { tenantSlug?: string | null }) {
  const router = useRouter();
  const session = useSessionStore((s) => s.session);
  const switchTenant = useSessionStore((s) => s.switchTenant);

  if (!session) return null;

  const memberships = session.user.memberships;
  const activeSlug = tenantSlug ?? session.activeTenantSlug;
  const activeMembership = memberships.find((m) => m.tenantSlug === activeSlug);

  if (!activeMembership && session.activeRole !== "super_admin") {
    return null;
  }

  const canSwitch = memberships.length > 1;
  const displayName = activeMembership?.tenantName ?? "Platform";

  if (!canSwitch) {
    return null;
  }

  const handleSelectTenant = (slug: string) => {
    switchTenant(slug);
    if (session.activeRole === "company_admin" || session.activeRole === "super_admin") {
      router.push(`/company/${slug}/dashboard`);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] hover:bg-[#dad4c5] cursor-pointer"
          aria-label="Switch organization workspace"
        >
          <span className="max-w-[110px] truncate">{displayName}</span>
          <ChevronsUpDown className="h-3 w-3 text-[var(--muted)]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Authorized Organizations</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {memberships.map((m) => {
          const isActive = m.tenantSlug === activeSlug;
          return (
            <DropdownMenuItem
              key={m.tenantId}
              onClick={() => handleSelectTenant(m.tenantSlug)}
              className={cn("justify-between", isActive && "bg-[var(--acc)] text-[var(--on)] focus:bg-[var(--acc)]")}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Image
                  src={m.logoUrl}
                  alt={`${m.tenantName} logo`}
                  width={20}
                  height={20}
                  className="h-5 w-5 rounded-[5px] bg-white object-contain"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{m.tenantName}</p>
                  <p className="truncate text-[10px] opacity-75">{m.industry}</p>
                </div>
              </div>
              {isActive && <Check className="h-3.5 w-3.5 shrink-0" />}
            </DropdownMenuItem>
          );
        })}
        {session.user.role === "super_admin" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/super-admin/dashboard")}>
              <Building2 className="h-4 w-4" />
              <span className="text-xs font-medium">Return to Super Admin</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
