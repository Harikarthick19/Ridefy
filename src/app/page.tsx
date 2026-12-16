"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { getDefaultRouteForRole, useSessionStore } from "@/stores/session-store";
import { PageLoadingSkeleton } from "@/components/shared/loading-skeleton";

export default function RootEntryPage() {
  const router = useRouter();
  const session = useSessionStore((s) => s.session);
  const hasHydrated = useSessionStore((s) => s.hasHydrated);

  React.useEffect(() => {
    if (!hasHydrated) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    const target =
      session.activeRole === "passenger"
        ? "/passenger/book"
        : getDefaultRouteForRole(session.activeRole, session.activeTenantSlug);
    router.replace(target);
  }, [hasHydrated, session, router]);

  return (
    <main className="mx-auto max-w-[1060px] px-6 py-12">
      <PageLoadingSkeleton cards={4} />
    </main>
  );
}
