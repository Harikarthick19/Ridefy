"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { CalendarClock, GitBranch, XCircle } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import type { BookingRecord } from "@/features/demo/types";
import { DataTable, type DataColumn } from "@/components/shared/data-table";
import { SearchFilter } from "@/components/shared/search-filter";
import { StatusBadge } from "@/components/shared/status-badge";
import { ProfilePanel } from "@/components/shared/profile-panel";
import { TripTimeline } from "@/components/shared/trip-timeline";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/shared/toast";
import { formatCurrency } from "@/lib/utils";

export default function CompanyBookingsPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { toast } = useToast();

  const companies = useDemoStore((s) => s.companies);
  const bookings = useDemoStore((s) => s.bookings);
  const passengers = useDemoStore((s) => s.passengers);
  const drivers = useDemoStore((s) => s.drivers);
  const assignDriverToBooking = useDemoStore((s) => s.assignDriverToBooking);
  const cancelBooking = useDemoStore((s) => s.cancelBooking);

  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const tenantBookings = bookings.filter((b) => b.tenantSlug === tenantSlug);
  const tenantDrivers = drivers.filter((d) => d.tenantSlug === tenantSlug && d.activeStatus === "active");

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [selected, setSelected] = React.useState<BookingRecord | null>(null);
  const [reassignTarget, setReassignTarget] = React.useState<BookingRecord | null>(null);
  const [driverId, setDriverId] = React.useState("");
  const [cancelTarget, setCancelTarget] = React.useState<BookingRecord | null>(null);

  const filtered = tenantBookings.filter((b) => {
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
      header: "Booking",
      render: (r) => (
        <div>
          <p className="font-mono text-xs font-semibold">{r.code}</p>
          <p className="text-[11px] capitalize text-[var(--muted)]">{r.bookingType}</p>
        </div>
      ),
    },
    {
      key: "passenger",
      header: "Passenger",
      render: (r) => {
        const px = passengers.find((p) => p.id === r.passengerId);
        return <span className="text-xs font-medium">{px?.fullName ?? "Commuter"}</span>;
      },
    },
    {
      key: "driver",
      header: "Driver",
      render: (r) => {
        const drv = r.driverId ? drivers.find((d) => d.id === r.driverId) : null;
        return <span className="text-xs text-[var(--ink)]">{drv?.fullName ?? "Unassigned"}</span>;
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
      key: "fare",
      header: "Fare",
      render: (r) => (
        <span className="text-xs font-semibold tabular-nums">
          {formatCurrency(r.estimatedFare, company?.currency)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <StatusBadge
          label={r.status.replace("_", " ")}
          intent={
            r.status === "completed"
              ? "success"
              : r.status === "cancelled"
                ? "danger"
                : r.status === "requested"
                  ? "warning"
                  : "info"
          }
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          {r.status !== "completed" && r.status !== "cancelled" && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setReassignTarget(r);
                  setDriverId(r.driverId ?? tenantDrivers[0]?.id ?? "");
                }}
              >
                <GitBranch className="h-3.5 w-3.5" />
                {r.driverId ? "Reassign" : "Assign"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-[#b42318]"
                onClick={() => setCancelTarget(r)}
                aria-label="Cancel booking"
              >
                <XCircle className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Booking Management
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Monitor instant and scheduled rides, reassign demo drivers, or cancel bookings.
        </p>
      </div>

      <SearchFilter
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search booking code or location..."
        filterValue={statusFilter}
        onFilterChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        filterOptions={[
          { label: "All Statuses", value: "all" },
          { label: "Requested", value: "requested" },
          { label: "Assigned", value: "assigned" },
          { label: "In Progress", value: "in_progress" },
          { label: "Completed", value: "completed" },
          { label: "Cancelled", value: "cancelled" },
        ]}
        onReset={() => {
          setSearch("");
          setStatusFilter("all");
        }}
      />

      <DataTable
        rows={filtered}
        columns={columns}
        rowKey={(r) => r.id}
        page={page}
        pageSize={8}
        onPageChange={setPage}
        onRowClick={(r) => setSelected(r)}
        emptyState={
          <EmptyState
            icon={CalendarClock}
            title="No bookings match"
            description="Adjust status filters or wait for commuters to request rides."
          />
        }
      />

      <Dialog open={Boolean(reassignTarget)} onOpenChange={() => setReassignTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign / Reassign Driver · {reassignTarget?.code}</DialogTitle>
            <DialogDescription>Select an active fleet driver for this trip.</DialogDescription>
          </DialogHeader>
          <Select value={driverId} onChange={(e) => setDriverId(e.target.value)}>
            {tenantDrivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.fullName} ({d.availability.replace("_", " ")})
              </option>
            ))}
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReassignTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (reassignTarget && driverId) {
                  assignDriverToBooking(reassignTarget.id, driverId, "Company Admin");
                  toast({ title: "Driver updated", intent: "success" });
                  setReassignTarget(null);
                }
              }}
            >
              Confirm Driver
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ProfilePanel
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Booking ${selected.code}` : ""}
        subtitle={selected ? `${selected.pickup.label} → ${selected.destination.label}` : ""}
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge label={selected.status.replace("_", " ")} intent="info" />
              <span className="font-mono text-sm font-semibold">
                {formatCurrency(selected.estimatedFare, company?.currency)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-[10px] border border-[var(--line)] p-3">
                <p className="text-[var(--muted)]">Pickup OTP</p>
                <p className="mt-1 font-mono text-base font-bold">{selected.pickupOtp}</p>
              </div>
              <div className="rounded-[10px] border border-[var(--line)] p-3">
                <p className="text-[var(--muted)]">Drop OTP</p>
                <p className="mt-1 font-mono text-base font-bold">{selected.dropOtp}</p>
              </div>
            </div>
            <TripTimeline
              steps={selected.timeline.map((t) => ({
                id: t.id,
                label: t.label,
                timestamp: t.timestamp,
                state: "completed",
              }))}
            />
          </div>
        )}
      </ProfilePanel>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={() => setCancelTarget(null)}
        title={`Cancel booking ${cancelTarget?.code ?? ""}?`}
        description="Marks the demo booking as cancelled and frees the assigned driver."
        confirmLabel="Cancel Booking"
        destructive={true}
        onConfirm={() => {
          if (cancelTarget) {
            cancelBooking(cancelTarget.id, "Cancelled by Company Admin");
            toast({ title: "Booking cancelled", intent: "info" });
          }
        }}
      />
    </div>
  );
}
