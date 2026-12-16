"use client";

import * as React from "react";
import { Ban, GitBranch } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { DataTable, type DataColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast";
import type { BookingRecord } from "@/features/demo/types";

export default function DispatcherCancellationsPage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const bookings = useDemoStore((s) => s.bookings);
  const drivers = useDemoStore((s) => s.drivers);
  const assignDriverToBooking = useDemoStore((s) => s.assignDriverToBooking);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const cancelled = bookings.filter((b) => b.tenantSlug === tenantSlug && b.status === "cancelled");
  const availableDriver = drivers.find(
    (d) => d.tenantSlug === tenantSlug && d.activeStatus === "active" && d.availability === "available"
  );

  const columns: DataColumn<BookingRecord>[] = [
    {
      key: "code",
      header: "Booking",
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
      key: "reason",
      header: "Cancellation Reason",
      render: (r) => <span className="text-xs text-[var(--muted)]">{r.cancellationReason ?? "Cancelled"}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: () => <StatusBadge label="Cancelled" intent="danger" />,
    },
    {
      key: "action",
      header: "Recovery",
      render: (r) => (
        <Button
          size="sm"
          variant="outline"
          disabled={!availableDriver}
          onClick={() => {
            if (!availableDriver) return;
            assignDriverToBooking(r.id, availableDriver.id, "Dispatcher Recovery");
            toast({
              title: `Reassigned ${r.code}`,
              description: `Assigned to ${availableDriver.fullName}.`,
              intent: "success",
            });
          }}
        >
          <GitBranch className="h-3.5 w-3.5" />
          Reassign Driver
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Cancellations &amp; Reassignment
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Recover cancelled corporate rides by immediately reassigning an available driver.
        </p>
      </div>

      <DataTable
        rows={cancelled}
        columns={columns}
        rowKey={(r) => r.id}
        emptyState={
          <EmptyState
            icon={Ban}
            title="No cancelled bookings"
            description="Cancelled or rejected rides appear here for audit and reassignment."
          />
        }
      />
    </div>
  );
}
