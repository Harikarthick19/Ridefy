"use client";

import * as React from "react";
import Image from "next/image";
import { CheckCircle2, GitBranch, Radio, XCircle } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { FleetMap } from "@/components/maps/fleet-map";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useToast } from "@/components/shared/toast";
import { formatCurrency, formatDistance, cn } from "@/lib/utils";

export default function DispatcherDashboardPage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const bookings = useDemoStore((s) => s.bookings);
  const drivers = useDemoStore((s) => s.drivers);
  const passengers = useDemoStore((s) => s.passengers);
  const vehicles = useDemoStore((s) => s.vehicles);
  const companies = useDemoStore((s) => s.companies);

  const assignDriverToBooking = useDemoStore((s) => s.assignDriverToBooking);
  const rejectBookingRequest = useDemoStore((s) => s.rejectBookingRequest);
  const markDriverArrived = useDemoStore((s) => s.markDriverArrived);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const tenantBookings = bookings.filter(
    (b) => b.tenantSlug === tenantSlug && b.status !== "completed" && b.status !== "cancelled"
  );
  const tenantDrivers = drivers.filter((d) => d.tenantSlug === tenantSlug);

  const [queueFilter, setQueueFilter] = React.useState<"all" | "requested" | "active">("all");
  const [selectedBookingId, setSelectedBookingId] = React.useState<string>(
    tenantBookings[0]?.id ?? ""
  );
  const [driverToAssign, setDriverToAssign] = React.useState<string>("");
  const [rejectOpen, setRejectOpen] = React.useState(false);

  const visibleQueue = tenantBookings.filter((b) => {
    if (queueFilter === "requested") return b.status === "requested" || b.status === "searching";
    if (queueFilter === "active") {
      return b.status === "assigned" || b.status === "arrived" || b.status === "in_progress";
    }
    return true;
  });

  const selectedBooking =
    tenantBookings.find((b) => b.id === selectedBookingId) ?? visibleQueue[0] ?? null;

  const eligibleDrivers = tenantDrivers.filter((d) => d.activeStatus === "active");
  const assignedDriver = selectedBooking?.driverId
    ? drivers.find((d) => d.id === selectedBooking.driverId)
    : null;
  const bookingPassenger = selectedBooking
    ? passengers.find((p) => p.id === selectedBooking.passengerId)
    : null;
  const assignedVehicle = selectedBooking?.vehicleId
    ? vehicles.find((v) => v.id === selectedBooking.vehicleId)
    : null;

  const handleAssign = () => {
    if (!selectedBooking) return;
    const targetDriverId =
      driverToAssign ||
      eligibleDrivers.find((d) => d.availability === "available")?.id ||
      eligibleDrivers[0]?.id;
    if (!targetDriverId) {
      toast({ title: "No eligible drivers available", intent: "warning" });
      return;
    }
    assignDriverToBooking(
      selectedBooking.id,
      targetDriverId,
      session?.user.fullName ?? "Dispatcher"
    );
    setDriverToAssign("");
    toast({
      title: "Driver assigned",
      description: `Booking ${selectedBooking.code} updated across Rider & Driver views.`,
      intent: "success",
    });
  };

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Full-Screen Live Dispatch Map */}
      <div className="fixed inset-0 z-0">
        <FleetMap
          pickup={selectedBooking?.pickup ?? null}
          destination={selectedBooking?.destination ?? null}
          drivers={tenantDrivers}
          assignedDriverId={selectedBooking?.driverId ?? null}
          routeCoordinates={selectedBooking?.routeCoordinates ?? []}
          onSelectDriver={(drvId) => setDriverToAssign(drvId)}
          etaMinutes={selectedBooking?.etaMinutes ?? null}
          heightClassName="h-full w-full"
          fullBleed={true}
          showSimulatorControls={true}
        />
      </div>

      {/* Left Floating Ride Queue Panel */}
      <aside className="fixed bottom-4 left-4 top-32 z-20 hidden w-[320px] flex-col overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--card)]/95 p-4 shadow-[0_18px_50px_rgba(19,33,28,0.18)] backdrop-blur-xs xl:flex">
        <div className="flex items-center justify-between pb-3">
          <h2 className="flex items-center gap-2 font-serif-editorial text-xl font-medium">
            <Radio className="h-4 w-4 text-[var(--acc)]" />
            Dispatch Queue
          </h2>
          <StatusBadge label={`${tenantBookings.length} live`} intent="success" />
        </div>
        <div className="mb-3 flex gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "requested", label: "Pending" },
              { id: "active", label: "Active" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setQueueFilter(tab.id)}
              className={cn(
                "rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer",
                queueFilter === tab.id
                  ? "bg-[var(--acc)] text-[var(--on)]"
                  : "bg-[var(--soft)] text-[var(--ink)]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {visibleQueue.map((b) => {
            const px = passengers.find((p) => p.id === b.passengerId);
            const active = selectedBooking?.id === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBookingId(b.id)}
                className={cn(
                  "w-full rounded-[16px] border p-3 text-left transition-all cursor-pointer",
                  active
                    ? "border-[var(--acc)] bg-[var(--acc)] text-[var(--on)]"
                    : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold">{b.code}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                    {b.status.replace("_", " ")}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs font-semibold">
                  {b.pickup.label} → {b.destination.label}
                </p>
                <p className="mt-0.5 text-[11px] opacity-80">
                  {px?.fullName ?? "Commuter"} · {b.vehicleCategory}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right / Bottom Floating Dispatch Action Card */}
      <aside className="fixed bottom-4 right-4 left-4 z-20 max-h-[55vh] overflow-y-auto rounded-[24px] border border-[var(--line)] bg-[var(--card)]/95 p-5 shadow-[0_18px_50px_rgba(19,33,28,0.2)] backdrop-blur-xs xl:left-auto xl:top-20 xl:bottom-auto xl:w-[330px]">
        <h3 className="font-serif-editorial text-xl font-medium">
          {selectedBooking ? `Dispatch · ${selectedBooking.code}` : "Select a Ride"}
        </h3>
        {selectedBooking ? (
          <div className="mt-3 space-y-3.5 text-xs">
            <div className="rounded-[14px] bg-[var(--paper)] p-3 space-y-1">
              <p className="font-semibold text-[var(--ink)]">
                {bookingPassenger?.fullName ?? "Commuter"} ·{" "}
                {formatDistance(selectedBooking.distanceKm, company?.distanceUnit)} ·{" "}
                {formatCurrency(selectedBooking.estimatedFare, company?.currency)}
              </p>
              <p className="text-[var(--muted)]">From: {selectedBooking.pickup.label}</p>
              <p className="text-[var(--muted)]">To: {selectedBooking.destination.label}</p>
              <p className="font-mono text-[11px] text-[var(--acc)]">
                Pickup OTP: {selectedBooking.pickupOtp} · Drop OTP: {selectedBooking.dropOtp}
              </p>
            </div>

            {assignedDriver && (
              <div className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] p-2.5">
                <Image
                  src={assignedDriver.avatarUrl}
                  alt={assignedDriver.fullName}
                  width={38}
                  height={38}
                  className="h-9 w-9 rounded-full"
                />
                <div>
                  <p className="font-semibold text-[var(--ink)]">{assignedDriver.fullName}</p>
                  <p className="text-[11px] text-[var(--muted)]">
                    {assignedVehicle?.registrationPlate ?? selectedBooking.vehicleCategory}
                  </p>
                </div>
              </div>
            )}

            <Select
              value={driverToAssign}
              onChange={(e) => setDriverToAssign(e.target.value)}
              aria-label="Select driver to assign"
            >
              <option value="">Choose available driver...</option>
              {eligibleDrivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName} ({d.availability.replace("_", " ")}) · ★ {d.rating}
                </option>
              ))}
            </Select>

            <Button className="w-full" size="sm" onClick={handleAssign}>
              <GitBranch className="h-3.5 w-3.5" />
              {assignedDriver ? "Reassign Driver" : "Accept & Assign Driver"}
            </Button>

            {selectedBooking.status === "assigned" && (
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => {
                  markDriverArrived(selectedBooking.id);
                  toast({ title: "Marked driver arrived", intent: "info" });
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mark Driver Arrived
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              className="w-full text-[#b42318]"
              onClick={() => setRejectOpen(true)}
            >
              <XCircle className="h-3.5 w-3.5" />
              Reject / Cancel Ride
            </Button>
          </div>
        ) : (
          <p className="mt-2 text-xs text-[var(--muted)]">No active rides in queue.</p>
        )}
      </aside>

      <ConfirmDialog
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        title={`Reject booking ${selectedBooking?.code ?? ""}?`}
        description="Cancels this ride request and releases any assigned driver."
        confirmLabel="Reject Request"
        destructive={true}
        onConfirm={() => {
          if (selectedBooking) {
            rejectBookingRequest(selectedBooking.id, "Cancelled by dispatcher");
            toast({ title: "Request rejected", intent: "info" });
          }
        }}
      />
    </div>
  );
}
