"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { GitBranch } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast";

export default function CompanyAllocationPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { toast } = useToast();

  const bookings = useDemoStore((s) => s.bookings);
  const drivers = useDemoStore((s) => s.drivers);
  const assignDriverToBooking = useDemoStore((s) => s.assignDriverToBooking);

  const pending = bookings.filter(
    (b) => b.tenantSlug === tenantSlug && (b.status === "requested" || b.status === "assigned")
  );
  const eligibleDrivers = drivers.filter(
    (d) => d.tenantSlug === tenantSlug && d.activeStatus === "active"
  );

  const [selectedDriverMap, setSelectedDriverMap] = React.useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Driver Allocation
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Allocate or reassign active corporate drivers to {tenantSlug} ride requests.
        </p>
      </div>

      {pending.length === 0 ? (
        <Card className="p-10 text-center text-sm text-[var(--muted)]">
          All bookings in {tenantSlug} are currently completed or cancelled.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pending.map((b) => {
            const currentDrvId = selectedDriverMap[b.id] ?? b.driverId ?? eligibleDrivers[0]?.id ?? "";
            return (
              <Card key={b.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold">{b.code}</span>
                    <StatusBadge
                      label={b.status}
                      intent={b.status === "requested" ? "warning" : "info"}
                    />
                  </div>
                  <CardTitle className="text-base">
                    {b.pickup.label} → {b.destination.label}
                  </CardTitle>
                  <CardDescription>Preferred Category: {b.vehicleCategory}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-2.5 sm:flex-row">
                  <Select
                    value={currentDrvId}
                    onChange={(e) =>
                      setSelectedDriverMap((prev) => ({ ...prev, [b.id]: e.target.value }))
                    }
                  >
                    {eligibleDrivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.fullName} ({d.availability.replace("_", " ")})
                      </option>
                    ))}
                  </Select>
                  <Button
                    disabled={!currentDrvId}
                    onClick={() => {
                      assignDriverToBooking(b.id, currentDrvId, "Company Admin");
                      toast({ title: `Driver allocated to ${b.code}`, intent: "success" });
                    }}
                  >
                    <GitBranch className="h-4 w-4" />
                    Allocate
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
