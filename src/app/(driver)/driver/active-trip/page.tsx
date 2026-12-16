"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MapPin, Navigation, ShieldCheck } from "lucide-react";
import { buildRoutePolyline } from "@/features/demo/seed-data";
import { computeHaversineKm, useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { FleetMap } from "@/components/maps/fleet-map";
import { OTPInput } from "@/components/shared/otp-input";
import { SwipeToComplete } from "@/components/shared/swipe-to-complete";
import { TripCompletedPopup } from "@/components/shared/trip-completed-popup";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/shared/toast";
import { formatCurrency, formatDistance } from "@/lib/utils";

function triggerDriverHaptic(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore if unsupported
    }
  }
}

export default function DriverActiveTripPage() {
  const router = useRouter();
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const drivers = useDemoStore((s) => s.drivers);
  const bookings = useDemoStore((s) => s.bookings);
  const passengers = useDemoStore((s) => s.passengers);
  const companies = useDemoStore((s) => s.companies);

  const markDriverArrived = useDemoStore((s) => s.markDriverArrived);
  const verifyPickupOtpAndStart = useDemoStore((s) => s.verifyPickupOtpAndStart);
  const completeTripAndCollectPayment = useDemoStore((s) => s.completeTripAndCollectPayment);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const driver =
    drivers.find((d) => d.email === session?.user.email) ??
    drivers.find((d) => d.tenantSlug === tenantSlug) ??
    drivers[0];

  const activeTrip = bookings.find(
    (b) =>
      b.driverId === driver?.id &&
      (b.status === "assigned" || b.status === "arrived" || b.status === "in_progress")
  );

  const [otpValue, setOtpValue] = React.useState("");
  const [completedModal, setCompletedModal] = React.useState<{
    code: string;
    routeLabel: string;
    distanceKm: number;
    fareAmount: number;
    driverPayout: number;
  } | null>(null);

  if ((!activeTrip || !driver) && !completedModal) {
    return (
      <EmptyState
        icon={Navigation}
        title="No active trip assigned"
        description="Accept an incoming ride request or wait on your dashboard for a new passenger."
        actionLabel="Go to Driver Dashboard"
        onAction={() => router.push("/driver/dashboard")}
      />
    );
  }

  const passenger = activeTrip ? passengers.find((p) => p.id === activeTrip.passengerId) : null;

  const handleVerifyPickup = () => {
    if (!activeTrip) return;
    const res = verifyPickupOtpAndStart(activeTrip.id, otpValue);
    if (!res.ok) {
      toast({ title: "Pickup OTP mismatch", description: res.error, intent: "error" });
      return;
    }
    setOtpValue("");
    triggerDriverHaptic(80);
    toast({ title: "Trip started!", description: "Driving toward destination.", intent: "success" });
  };

  const handleEndRideAndCollect = () => {
    if (!activeTrip) return;
    const snapshot = {
      code: activeTrip.code,
      routeLabel: `${activeTrip.pickup.label} → ${activeTrip.destination.label}`,
      distanceKm: activeTrip.distanceKm,
      fareAmount: activeTrip.estimatedFare,
      driverPayout: Math.round(activeTrip.estimatedFare * 0.78),
    };
    const res = completeTripAndCollectPayment(activeTrip.id);
    if (!res.ok) {
      toast({ title: "Could not complete trip", description: res.error, intent: "error" });
      return;
    }
    triggerDriverHaptic([120, 60, 180]);
    setCompletedModal(snapshot);
  };

  const driverDistanceKm =
    activeTrip && driver
      ? activeTrip.status === "in_progress"
        ? computeHaversineKm(driver.currentLocation, activeTrip.destination)
        : computeHaversineKm(driver.currentLocation, activeTrip.pickup)
      : null;

  const approachLine =
    activeTrip && driver && (activeTrip.status === "assigned" || activeTrip.status === "arrived")
      ? buildRoutePolyline(
          [driver.currentLocation.lat, driver.currentLocation.lng],
          [activeTrip.pickup.lat, activeTrip.pickup.lng],
          6
        )
      : [];

  return (
    <div className="space-y-5">
      {activeTrip && driver && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
                  Active Trip · {activeTrip.code}
                </h2>
                <StatusBadge
                  label={activeTrip.status.replace("_", " ").toUpperCase()}
                  intent={activeTrip.status === "in_progress" ? "success" : "info"}
                />
              </div>
              <p className="text-xs text-[var(--muted)]">
                {formatDistance(activeTrip.distanceKm, company?.distanceUnit)} · Fare{" "}
                {formatCurrency(activeTrip.estimatedFare, company?.currency)}
              </p>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link href="/driver/history">View Trip History</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <FleetMap
                pickup={activeTrip.pickup}
                destination={activeTrip.destination}
                drivers={[driver]}
                assignedDriverId={driver.id}
                routeCoordinates={activeTrip.routeCoordinates}
                approachCoordinates={approachLine}
                driverDistanceKm={driverDistanceKm}
                etaMinutes={activeTrip.etaMinutes}
                heightClassName="h-[340px] lg:h-[500px]"
                showSimulatorControls={true}
              />
            </div>

            <div className="space-y-4 lg:col-span-5">
              {/* Passenger Card */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Passenger Details</CardTitle>
                  <CardDescription>Pick up and drop off safely.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {passenger && (
                    <div className="flex items-center gap-3">
                      <Image
                        src={passenger.avatarUrl}
                        alt={passenger.fullName}
                        width={44}
                        height={44}
                        className="h-11 w-11 rounded-full border border-[var(--line)] bg-white"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[var(--ink)]">
                          {passenger.fullName}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          {passenger.department} · {passenger.phone}
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="space-y-2 rounded-[14px] bg-[var(--paper)] p-3 text-xs">
                    <p className="flex items-center gap-1.5 font-medium text-[var(--ink)]">
                      <MapPin className="h-3.5 w-3.5 text-[var(--acc)]" />
                      Pickup: {activeTrip.pickup.label}
                    </p>
                    <p className="flex items-center gap-1.5 font-medium text-[var(--ink)]">
                      <MapPin className="h-3.5 w-3.5 text-[#b42318]" />
                      Drop: {activeTrip.destination.label}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Pickup OTP -> Start Ride, then Swipe/Button to End Ride & Collect Payment */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <ShieldCheck className="h-4 w-4 text-[var(--acc)]" />
                    {activeTrip.status === "in_progress"
                      ? "End Ride & Collect Payment"
                      : "Start Ride with Pickup OTP"}
                  </CardTitle>
                  <CardDescription>
                    {activeTrip.status === "in_progress"
                      ? "Slide the bar or tap the button once the passenger reaches the drop location."
                      : `Ask passenger for their 4-digit Pickup OTP (Demo code: ${activeTrip.pickupOtp}).`}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {activeTrip.status === "assigned" && (
                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() => {
                        markDriverArrived(activeTrip.id);
                        triggerDriverHaptic(60);
                        toast({ title: "Marked arrived at pickup", intent: "info" });
                      }}
                    >
                      Mark Arrived at Pickup
                    </Button>
                  )}

                  {(activeTrip.status === "assigned" || activeTrip.status === "arrived") && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--ink)]">Enter Pickup OTP</span>
                        <button
                          type="button"
                          onClick={() => setOtpValue(activeTrip.pickupOtp)}
                          className="font-semibold text-[var(--acc)] hover:underline cursor-pointer"
                        >
                          Fill {activeTrip.pickupOtp}
                        </button>
                      </div>
                      <OTPInput length={4} value={otpValue} onChange={setOtpValue} />
                      <Button
                        className="w-full"
                        size="lg"
                        disabled={otpValue.length < 4}
                        onClick={handleVerifyPickup}
                      >
                        Verify Pickup OTP &amp; Start Ride
                      </Button>
                    </div>
                  )}

                  {activeTrip.status === "in_progress" && (
                    <SwipeToComplete
                      fareAmount={activeTrip.estimatedFare}
                      currency={company?.currency}
                      onComplete={handleEndRideAndCollect}
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}

      {/* Animated Green Tick Trip Completed Celebration Modal */}
      <TripCompletedPopup
        open={Boolean(completedModal)}
        onOpenChange={(open) => {
          if (!open) {
            setCompletedModal(null);
            router.push("/driver/dashboard");
          }
        }}
        role="driver"
        bookingCode={completedModal?.code ?? ""}
        routeLabel={completedModal?.routeLabel ?? ""}
        distanceKm={completedModal?.distanceKm ?? 0}
        fareAmount={completedModal?.fareAmount ?? 0}
        currency={company?.currency}
        driverPayout={completedModal?.driverPayout ?? 0}
        actionLabel="Back to Driver Dashboard"
        onAction={() => router.push("/driver/dashboard")}
      />
    </div>
  );
}
