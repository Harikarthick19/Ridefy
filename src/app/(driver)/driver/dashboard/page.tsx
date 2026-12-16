"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Car, CheckCircle2, DollarSign, History, LifeBuoy, Navigation, Radio, Star } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { DriverOfferCard } from "@/features/driver/driver-offer-card";
import { FleetMap } from "@/components/maps/fleet-map";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/shared/toast";
import { formatCurrency, formatDistance } from "@/lib/utils";

export default function DriverDashboardPage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const drivers = useDemoStore((s) => s.drivers);
  const vehicles = useDemoStore((s) => s.vehicles);
  const bookings = useDemoStore((s) => s.bookings);
  const passengers = useDemoStore((s) => s.passengers);
  const companies = useDemoStore((s) => s.companies);
  const setDriverAvailability = useDemoStore((s) => s.setDriverAvailability);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const driver =
    drivers.find((d) => d.email === session?.user.email) ??
    drivers.find((d) => d.tenantSlug === tenantSlug) ??
    drivers[0];
  const vehicle = driver?.assignedVehicleId
    ? vehicles.find((v) => v.id === driver.assignedVehicleId)
    : null;

  const activeTrip = bookings.find(
    (b) =>
      b.driverId === driver?.id &&
      (b.status === "assigned" || b.status === "arrived" || b.status === "in_progress")
  );

  const incomingRequests = bookings.filter((b) => {
    if (b.tenantSlug !== tenantSlug || b.status !== "requested" || !driver) return false;
    if (b.offeredDriverId) return b.offeredDriverId === driver.id;
    return !(b.rejectedDriverIds ?? []).includes(driver.id);
  });

  const completedTrips = bookings.filter(
    (b) => b.driverId === driver?.id && b.status === "completed"
  );
  const recentTenantCompleted = bookings
    .filter((b) => b.tenantSlug === tenantSlug && b.status === "completed")
    .slice(0, 4);

  const todayCollected = completedTrips.reduce((sum, b) => sum + b.estimatedFare, 0);

  if (!driver) return null;

  const isOnline = driver.availability !== "offline";

  const handleToggleOnline = (checked: boolean) => {
    setDriverAvailability(driver.id, checked ? "available" : "offline");
    toast({
      title: checked ? "You are now Online" : "You are now Offline",
      description: checked
        ? "Ready to receive passenger ride requests."
        : "Paused incoming requests.",
      intent: checked ? "success" : "info",
    });
  };

  return (
    <div className="space-y-5">
      {/* Online / Offline Strip */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Image
              src={driver.avatarUrl}
              alt={driver.fullName}
              width={56}
              height={56}
              className="h-14 w-14 rounded-full border border-[var(--line)] bg-white"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={driver.availability.replace("_", " ").toUpperCase()}
                  intent={
                    driver.availability === "on_trip"
                      ? "info"
                      : driver.availability === "available"
                        ? "success"
                        : "neutral"
                  }
                />
                <span className="rounded-[6px] border-[1.5px] border-[#13211c] bg-[#f3efe2] px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#13211c]">
                  {vehicle?.registrationPlate ?? "TN 66 AB 1234"}
                </span>
              </div>
              <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
                Welcome, {driver.fullName}
              </h2>
              <p className="text-xs text-[var(--muted)]">
                {vehicle ? `${vehicle.makeModel} (${vehicle.category})` : "Unassigned"} ·{" "}
                {driver.currentLocation.address}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-[16px] border border-[var(--line)] bg-[var(--paper)] px-4 py-3 sm:justify-end">
            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold text-[var(--ink)]">
                {isOnline ? "Online · Ready for Rides" : "Offline"}
              </p>
              <p className="text-[11px] text-[var(--muted)]">Toggle duty status</p>
            </div>
            <Switch
              checked={isOnline}
              onCheckedChange={handleToggleOnline}
              aria-label="Toggle driver availability"
            />
          </div>
        </CardContent>
      </Card>

      {/* Live Incoming Requests (25-second Accept Countdown) */}
      {incomingRequests.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-serif-editorial text-xl font-medium text-[var(--ink)]">
              <Radio className="h-4 w-4 text-[var(--acc)] animate-pulse" />
              New Ride Request ({incomingRequests.length})
            </h3>
            <span className="text-xs text-[var(--muted)]">
              Accept within 25s before redirect
            </span>
          </div>
          <div className="space-y-3">
            {incomingRequests.map((req) => (
              <DriverOfferCard
                key={req.id}
                booking={req}
                driver={driver}
                currency={company?.currency}
                distanceUnit={company?.distanceUnit}
                disabled={!isOnline}
              />
            ))}
          </div>
        </div>
      )}

      {/* Active Trip Banner */}
      {activeTrip && (
        <Card className="border-[var(--acc)] bg-[var(--soft)]/55">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <StatusBadge label={`Active Trip · ${activeTrip.code}`} intent="success" />
              <span className="font-mono text-xs font-semibold text-[var(--acc)]">
                ETA {activeTrip.etaMinutes} min
              </span>
            </div>
            <CardTitle className="text-lg">
              {activeTrip.pickup.label} → {activeTrip.destination.label}
            </CardTitle>
            <CardDescription>
              Passenger:{" "}
              {passengers.find((p) => p.id === activeTrip.passengerId)?.fullName ?? "Passenger"} ·{" "}
              Status: {activeTrip.status.replace("_", " ")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/driver/active-trip">
                <Navigation className="h-4 w-4" />
                Open Active Trip &amp; End Ride
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Earnings & Shift KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Monthly Earnings"
          value={formatCurrency(driver.earningsMonth, company?.currency)}
          subtitle="78% driver payout"
          icon={DollarSign}
          accent="green"
        />
        <StatCard
          title="Today's Collected"
          value={formatCurrency(todayCollected, company?.currency)}
          subtitle={`${completedTrips.length} completed today`}
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          title="Lifetime Trips"
          value={driver.totalTrips}
          subtitle={company?.name ?? "Ravi Cabs"}
          icon={Car}
          accent="blue"
        />
        <StatCard
          title="Driver Rating"
          value={`★ ${driver.rating}`}
          subtitle="Verified rider reviews"
          icon={Star}
          accent="amber"
        />
      </div>

      {/* Live Map + Vehicle & Quick Actions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7 overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle>Live Position · Coimbatore, Tamil Nadu</CardTitle>
            <CardDescription>
              {incomingRequests.length > 0
                ? "Incoming request ready above — accept within 25s!"
                : "Stay online to receive incoming passenger bookings automatically."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FleetMap
              pickup={activeTrip?.pickup ?? incomingRequests[0]?.pickup ?? null}
              destination={activeTrip?.destination ?? incomingRequests[0]?.destination ?? null}
              drivers={[driver]}
              assignedDriverId={driver.id}
              routeCoordinates={activeTrip?.routeCoordinates ?? []}
              heightClassName="h-[300px]"
              showSimulatorControls={true}
            />
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-5">
          {vehicle && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Assigned Vehicle</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-4">
                <Image
                  src={vehicle.photoUrl}
                  alt={vehicle.makeModel}
                  width={84}
                  height={48}
                  className="h-12 w-21 rounded-[8px] object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[var(--ink)]">{vehicle.makeModel}</p>
                  <p className="text-xs text-[var(--muted)]">
                    {vehicle.category} · {vehicle.odometerKm.toLocaleString()} km
                  </p>
                  <div className="mt-1.5 inline-block rounded-[6px] border-[1.5px] border-[#13211c] bg-[#f3efe2] px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-[#13211c]">
                    {vehicle.registrationPlate}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2.5">
              <Button asChild variant="secondary" size="sm">
                <Link href="/driver/requests">
                  <Radio className="h-3.5 w-3.5" />
                  Requests ({incomingRequests.length})
                </Link>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <Link href="/driver/active-trip">
                  <Navigation className="h-3.5 w-3.5" />
                  Active Trip
                </Link>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <Link href="/driver/history">
                  <History className="h-3.5 w-3.5" />
                  Trip History
                </Link>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <Link href="/driver/support">
                  <LifeBuoy className="h-3.5 w-3.5" />
                  Support / SOS
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Recent Fleet Trips</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-[var(--line)]">
              {recentTenantCompleted.slice(0, 3).map((b) => (
                <div key={b.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-semibold text-[var(--ink)]">
                      {b.pickup.label} → {b.destination.label}
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">
                      {b.code} · {formatDistance(b.distanceKm, company?.distanceUnit)}
                    </p>
                  </div>
                  <span className="font-serif-editorial text-base font-medium text-[#15803d] tabular-nums">
                    {formatCurrency(b.estimatedFare, company?.currency)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
