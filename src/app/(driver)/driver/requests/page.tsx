"use client";

import * as React from "react";
import { Radio } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { DriverOfferCard } from "@/features/driver/driver-offer-card";
import { EmptyState } from "@/components/shared/empty-state";

export default function DriverRequestsPage() {
  const session = useSessionStore((s) => s.session);
  const drivers = useDemoStore((s) => s.drivers);
  const bookings = useDemoStore((s) => s.bookings);
  const companies = useDemoStore((s) => s.companies);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const driver =
    drivers.find((d) => d.email === session?.user.email) ??
    drivers.find((d) => d.tenantSlug === tenantSlug) ??
    drivers[0];

  const requests = bookings.filter((b) => {
    if (b.tenantSlug !== tenantSlug || b.status !== "requested" || !driver) return false;
    if (b.offeredDriverId) return b.offeredDriverId === driver.id;
    return !(b.rejectedDriverIds ?? []).includes(driver.id);
  });

  if (!driver || requests.length === 0) {
    return (
      <EmptyState
        icon={Radio}
        title="No incoming ride requests"
        description="New passenger bookings offered to you appear here with a 25-second countdown to Accept or Decline."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
          Incoming Ride Requests
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Tap Accept within 25 seconds to pick up the passenger, or Decline to redirect immediately.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {requests.map((req) => (
          <DriverOfferCard
            key={req.id}
            booking={req}
            driver={driver}
            currency={company?.currency}
            distanceUnit={company?.distanceUnit}
            disabled={driver.availability === "offline"}
          />
        ))}
      </div>
    </div>
  );
}
