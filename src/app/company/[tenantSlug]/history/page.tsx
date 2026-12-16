"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { History } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import type { BookingRecord } from "@/features/demo/types";
import { DataTable, type DataColumn } from "@/components/shared/data-table";
import { SearchFilter } from "@/components/shared/search-filter";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency, formatDistance } from "@/lib/utils";

export default function CompanyHistoryPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const companies = useDemoStore((s) => s.companies);
  const bookings = useDemoStore((s) => s.bookings);
  const passengers = useDemoStore((s) => s.passengers);
  const drivers = useDemoStore((s) => s.drivers);

  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const rows = bookings.filter((b) => {
    if (b.tenantSlug !== tenantSlug) return false;
    if (statusFilter === "all" && b.status !== "completed" && b.status !== "cancelled") return false;
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        b.code.toLowerCase().includes(q) ||
        b.pickup.label.toLowerCase().includes(q) ||
        b.destination.label.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const columns: DataColumn<BookingRecord>[] = [
    {
      key: "code",
      header: "Trip",
      render: (r) => <span className="font-mono text-xs font-semibold">{r.code}</span>,
    },
    {
      key: "passenger",
      header: "Passenger",
      render: (r) => {
        const px = passengers.find((p) => p.id === r.passengerId);
        return <span className="text-xs">{px?.fullName ?? "Commuter"}</span>;
      },
    },
    {
      key: "driver",
      header: "Driver",
      render: (r) => {
        const drv = r.driverId ? drivers.find((d) => d.id === r.driverId) : null;
        return <span className="text-xs">{drv?.fullName ?? "—"}</span>;
      },
    },
    {
      key: "route",
      header: "Route",
      render: (r) => (
        <span className="text-xs text-[var(--muted)]">
          {r.pickup.label} → {r.destination.label}
        </span>
      ),
    },
    {
      key: "metrics",
      header: "Distance / Fare",
      render: (r) => (
        <span className="text-xs font-semibold tabular-nums">
          {formatDistance(r.distanceKm, company?.distanceUnit)} ·{" "}
          {formatCurrency(r.estimatedFare, company?.currency)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <StatusBadge
          label={r.status}
          intent={r.status === "completed" ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Corporate Travel History
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Completed and cancelled rides audited for {company?.name ?? tenantSlug}.
        </p>
      </div>

      <SearchFilter
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search trip code or route..."
        filterValue={statusFilter}
        onFilterChange={setStatusFilter}
        filterOptions={[
          { label: "Completed & Cancelled", value: "all" },
          { label: "Completed", value: "completed" },
          { label: "Cancelled", value: "cancelled" },
        ]}
        onReset={() => {
          setSearch("");
          setStatusFilter("all");
        }}
      />

      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        emptyState={
          <EmptyState
            icon={History}
            title="No archived trips"
            description="Completed rides appear here automatically."
          />
        }
      />
    </div>
  );
}
