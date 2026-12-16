"use client";

import * as React from "react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { FleetMap } from "@/components/maps/fleet-map";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

export default function DispatcherTrackingPage() {
  const session = useSessionStore((s) => s.session);
  const drivers = useDemoStore((s) => s.drivers);
  const bookings = useDemoStore((s) => s.bookings);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const [filter, setFilter] = React.useState<"all" | "available" | "on_trip">("all");
  const tenantDrivers = drivers.filter((d) => {
    if (d.tenantSlug !== tenantSlug) return false;
    if (filter === "all") return d.activeStatus === "active";
    return d.availability === filter;
  });

  const activeBooking = bookings.find(
    (b) => b.tenantSlug === tenantSlug && (b.status === "in_progress" || b.status === "assigned")
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Live Fleet Map
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Real-time OpenStreetMap fleet oversight with Demo GPS simulation controls.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "all", label: "All Active" },
              { id: "available", label: "Available" },
              { id: "on_trip", label: "On Trip" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={cn(
                "rounded-[9px] px-3 py-1.5 text-xs font-medium cursor-pointer",
                filter === f.id
                  ? "bg-[var(--acc)] text-white"
                  : "border border-[var(--line)] bg-white text-[var(--muted)]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <FleetMap
        pickup={activeBooking?.pickup ?? null}
        destination={activeBooking?.destination ?? null}
        drivers={tenantDrivers}
        assignedDriverId={activeBooking?.driverId ?? null}
        routeCoordinates={activeBooking?.routeCoordinates ?? []}
        etaMinutes={activeBooking?.etaMinutes ?? null}
        heightClassName="h-[520px]"
        showSimulatorControls={true}
      />

      <div className="flex flex-wrap gap-2">
        {tenantDrivers.map((d) => (
          <div
            key={d.id}
            className="flex items-center gap-2 rounded-[10px] border border-[var(--line)] bg-white px-3 py-2 text-xs"
          >
            <span className="font-semibold text-[var(--ink)]">{d.fullName}</span>
            <StatusBadge
              label={d.availability.replace("_", " ")}
              intent={d.availability === "available" ? "success" : "info"}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
