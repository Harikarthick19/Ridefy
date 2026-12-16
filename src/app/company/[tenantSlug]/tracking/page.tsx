"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useDemoStore } from "@/features/demo/demo-store";
import { FleetMap } from "@/components/maps/fleet-map";
import { StatusBadge } from "@/components/shared/status-badge";

export default function CompanyTrackingPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const drivers = useDemoStore((s) => s.drivers);
  const bookings = useDemoStore((s) => s.bookings);

  const tenantDrivers = drivers.filter((d) => d.tenantSlug === tenantSlug && d.activeStatus === "active");
  const activeRide = bookings.find(
    (b) => b.tenantSlug === tenantSlug && (b.status === "in_progress" || b.status === "assigned")
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Live Fleet Tracking · {tenantSlug}
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Real-time OpenStreetMap tiles with Demo GPS simulation controls.
          </p>
        </div>
        <StatusBadge label={`${tenantDrivers.length} Active Vehicles`} intent="info" />
      </div>

      <FleetMap
        pickup={activeRide?.pickup ?? null}
        destination={activeRide?.destination ?? null}
        drivers={tenantDrivers}
        assignedDriverId={activeRide?.driverId ?? null}
        routeCoordinates={activeRide?.routeCoordinates ?? []}
        etaMinutes={activeRide?.etaMinutes ?? null}
        heightClassName="h-[540px]"
        showSimulatorControls={true}
      />
    </div>
  );
}
