"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { authService } from "@/features/auth/service";
import { getDefaultRouteForRole, useSessionStore } from "@/stores/session-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast";

export default function SelectCompanyPage() {
  const router = useRouter();
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const setSession = useSessionStore((s) => s.setSession);
  const hasHydrated = useSessionStore((s) => s.hasHydrated);

  const [query, setQuery] = React.useState("");
  const [selectingSlug, setSelectingSlug] = React.useState<string | null>(null);

  if (hasHydrated && !session) {
    return (
      <div className="rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-8 shadow-[0_18px_60px_rgba(19,33,28,0.14)]">
        <h1 className="font-serif-editorial text-[28px] font-medium">Sign in required</h1>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          Sign in first to select an organization workspace.
        </p>
        <Button asChild className="mt-5 w-full" size="lg">
          <Link href="/login">Go to Sign In</Link>
        </Button>
      </div>
    );
  }

  const memberships = session?.user.memberships ?? [];
  const filtered = memberships.filter(
    (m) =>
      m.tenantName.toLowerCase().includes(query.trim().toLowerCase()) ||
      m.industry.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleSelect = async (tenantSlug: string) => {
    if (!session) return;
    setSelectingSlug(tenantSlug);
    try {
      const updated = await authService.selectWorkspace(session.user, tenantSlug);
      setSession(updated);
      toast({ title: `Entered ${tenantSlug}`, intent: "success" });
      router.push(getDefaultRouteForRole(updated.activeRole, updated.activeTenantSlug));
    } finally {
      setSelectingSlug(null);
    }
  };

  return (
    <div className="rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-8 shadow-[0_18px_60px_rgba(19,33,28,0.14)] space-y-4">
      <div>
        <h1 className="font-serif-editorial text-[28px] font-medium leading-tight">
          Choose workspace
        </h1>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Each organization runs an isolated fleet, roster, and brand environment.
        </p>
      </div>

      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter organizations..."
        aria-label="Filter organizations"
      />

      <div className="space-y-2.5">
        {filtered.map((m) => (
          <button
            key={m.tenantId}
            type="button"
            disabled={selectingSlug !== null}
            onClick={() => handleSelect(m.tenantSlug)}
            className="flex w-full items-center justify-between rounded-[16px] bg-[var(--paper)] p-3.5 text-left transition-colors hover:bg-[var(--soft)] cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Image
                src={m.logoUrl}
                alt={m.tenantName}
                width={38}
                height={38}
                className="h-9 w-9 rounded-[9px] bg-white object-contain p-1"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{m.tenantName}</span>
                  <StatusBadge label={m.role.replace("_", " ")} intent="success" />
                </div>
                <p className="text-xs text-[var(--muted)]">{m.industry}</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--muted)]" />
          </button>
        ))}
      </div>

      {session?.user.role === "super_admin" && (
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => router.push("/super-admin/dashboard")}
        >
          Open Platform Overview
        </Button>
      )}
    </div>
  );
}
