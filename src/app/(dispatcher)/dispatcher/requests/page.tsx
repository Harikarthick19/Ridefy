"use client";

import * as React from "react";
import { GitBranch, Radio, XCircle } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import type { BookingRecord } from "@/features/demo/types";
import { useSessionStore } from "@/stores/session-store";
import { DataTable, type DataColumn } from "@/components/shared/data-table";
import { SearchFilter } from "@/components/shared/search-filter";
import { StatusBadge } from "@/components/shared/status-badge";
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

export default function DispatcherRequestsPage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const bookings = useDemoStore((s) => s.bookings);
  const passengers = useDemoStore((s) => s.passengers);
  const drivers = useDemoStore((s) => s.drivers);
  const companies = useDemoStore((s) => s.companies);
  const assignDriverToBooking = useDemoStore((s) => s.assignDriverToBooking);
  const rejectBookingRequest = useDemoStore((s) => s.rejectBookingRequest);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [assignModalBooking, setAssignModalBooking] = React.useState<BookingRecord | null>(null);
  const [selectedDriverId, setSelectedDriverId] = React.useState("");

  const activeDrivers = drivers.filter((d) => d.tenantSlug === tenantSlug && d.activeStatus === "active");

  const filtered = bookings.filter((b) => {
    if (b.tenantSlug !== tenantSlug || b.status === "completed") return false;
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
      header: "Request",
      render: (r) => <span className="font-mono text-xs font-semibold">{r.code}</span>,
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
      key: "route",
      header: "Pickup → Destination",
      render: (r) => (
        <span className="text-xs text-[var(--ink)]">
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
          intent={r.status === "requested" ? "warning" : r.status === "cancelled" ? "danger" : "info"}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <div className="flex items-center gap-2">
          {r.status !== "cancelled" && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setAssignModalBooking(r);
                  setSelectedDriverId(activeDrivers[0]?.id ?? "");
                }}
              >
                <GitBranch className="h-3.5 w-3.5" />
                {r.driverId ? "Reassign" : "Assign"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-[#b42318]"
                onClick={() => {
                  rejectBookingRequest(r.id, "Cancelled by dispatcher");
                  toast({ title: `Rejected ${r.code}`, intent: "info" });
                }}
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
          Incoming Ride Requests
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Review pending requests and assign or reassign corporate drivers.
        </p>
      </div>

      <SearchFilter
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search booking code or pickup..."
        filterValue={statusFilter}
        onFilterChange={setStatusFilter}
        filterOptions={[
          { label: "All Active", value: "all" },
          { label: "Requested", value: "requested" },
          { label: "Assigned", value: "assigned" },
          { label: "In Progress", value: "in_progress" },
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
        emptyState={
          <EmptyState
            icon={Radio}
            title="No ride requests match"
            description="New passenger bookings appear here immediately."
          />
        }
      />

      <Dialog open={Boolean(assignModalBooking)} onOpenChange={() => setAssignModalBooking(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Driver · {assignModalBooking?.code}</DialogTitle>
            <DialogDescription>
              Choose an active driver for {assignModalBooking?.pickup.label} →{" "}
              {assignModalBooking?.destination.label}.
            </DialogDescription>
          </DialogHeader>
          <Select
            value={selectedDriverId}
            onChange={(e) => setSelectedDriverId(e.target.value)}
          >
            {activeDrivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.fullName} ({d.availability.replace("_", " ")}) · ★ {d.rating}
              </option>
            ))}
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignModalBooking(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (assignModalBooking && selectedDriverId) {
                  assignDriverToBooking(assignModalBooking.id, selectedDriverId, "Dispatcher");
                  toast({ title: "Driver assigned", intent: "success" });
                  setAssignModalBooking(null);
                }
              }}
            >
              Confirm Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
