"use client";

import * as React from "react";
import Image from "next/image";
import { GitBranch } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/shared/toast";

export default function DispatcherAllocationPage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const bookings = useDemoStore((s) => s.bookings);
  const drivers = useDemoStore((s) => s.drivers);
  const vehicles = useDemoStore((s) => s.vehicles);
  const assignDriverToBooking = useDemoStore((s) => s.assignDriverToBooking);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const pendingBookings = bookings.filter(
    (b) => b.tenantSlug === tenantSlug && (b.status === "requested" || b.status === "assigned")
  );
  const tenantDrivers = drivers.filter((d) => d.tenantSlug === tenantSlug && d.activeStatus === "active");

  const [selectedBookingId, setSelectedBookingId] = React.useState(pendingBookings[0]?.id ?? "");

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Driver Allocation Matrix
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Select a booking and allocate any available fleet driver in one click.
          </p>
        </div>

        <div className="w-full sm:w-80">
          <Select
            value={selectedBookingId}
            onChange={(e) => setSelectedBookingId(e.target.value)}
            aria-label="Select booking to allocate"
          >
            {pendingBookings.length === 0 ? (
              <option value="">No pending bookings</option>
            ) : (
              pendingBookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} · {b.pickup.label} ({b.status})
                </option>
              ))
            )}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tenantDrivers.map((drv) => {
          const vehicle = vehicles.find((v) => v.id === drv.assignedVehicleId);
          const targetBooking = pendingBookings.find((b) => b.id === selectedBookingId) ?? pendingBookings[0];
          return (
            <Card key={drv.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Image
                      src={drv.avatarUrl}
                      alt={drv.fullName}
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-full border border-[var(--line)]"
                    />
                    <div>
                      <CardTitle>{drv.fullName}</CardTitle>
                      <CardDescription>
                        ★ {drv.rating} · {drv.totalTrips} trips
                      </CardDescription>
                    </div>
                  </div>
                  <StatusBadge
                    label={drv.availability.replace("_", " ")}
                    intent={drv.availability === "available" ? "success" : "info"}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-[10px] bg-[var(--paper)] p-3 text-xs">
                  <p className="font-medium text-[var(--ink)]">
                    {vehicle ? `${vehicle.makeModel} (${vehicle.category})` : "No vehicle assigned"}
                  </p>
                  <p className="mt-0.5 text-[var(--muted)]">
                    {vehicle?.registrationPlate ?? "Unassigned"} · {drv.currentLocation.address}
                  </p>
                </div>
                <Button
                  size="sm"
                  className="w-full"
                  disabled={!targetBooking}
                  onClick={() => {
                    if (!targetBooking) return;
                    assignDriverToBooking(targetBooking.id, drv.id, "Dispatcher");
                    toast({
                      title: `Assigned ${drv.fullName}`,
                      description: `Linked to ${targetBooking.code}.`,
                      intent: "success",
                    });
                  }}
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  {targetBooking ? `Assign to ${targetBooking.code}` : "No Booking Selected"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
