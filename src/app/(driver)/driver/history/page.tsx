"use client";

import * as React from "react";
import { History } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { DataTable, type DataColumn } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency, formatDistance } from "@/lib/utils";
import type { BookingRecord } from "@/features/demo/types";

export default function DriverHistoryPage() {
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

  const myHistory = bookings.filter((b) => b.driverId === driver?.id);

  const columns: DataColumn<BookingRecord>[] = [
    {
      key: "code",
      header: "Trip ID",
      render: (r) => <span className="font-mono text-xs font-semibold">{r.code}</span>,
    },
    {
      key: "route",
      header: "Route",
      render: (r) => (
        <span className="text-xs">
          {r.pickup.label} → {r.destination.label}
        </span>
      ),
    },
    {
      key: "distance",
      header: "Distance",
      render: (r) => (
        <span className="text-xs tabular-nums">
          {formatDistance(r.distanceKm, company?.distanceUnit)}
        </span>
      ),
    },
    {
      key: "payout",
      header: "Driver Payout",
      render: (r) => (
        <span className="text-xs font-semibold text-[var(--acc)] tabular-nums">
          {formatCurrency(r.estimatedFare * 0.78, company?.currency)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <StatusBadge
          label={r.status.replace("_", " ")}
          intent={r.status === "completed" ? "success" : "info"}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Driver Trip History
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Completed and active corporate trips assigned to {driver?.fullName}.
        </p>
      </div>
      <DataTable
        rows={myHistory}
        columns={columns}
        rowKey={(r) => r.id}
        emptyState={
          <EmptyState
            icon={History}
            title="No trip history yet"
            description="Completed rides appear here automatically."
          />
        }
      />
    </div>
  );
}
