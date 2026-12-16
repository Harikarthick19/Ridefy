"use client";

import * as React from "react";
import Image from "next/image";
import {
  ArrowUpDown,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Coins,
  MessageSquare,
  Navigation,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  LOCATION_PRESETS,
  VEHICLE_CATEGORY_RATES,
  buildRoutePolyline,
} from "@/features/demo/seed-data";
import {
  computeHaversineKm,
  estimateFareAndEta,
  useDemoStore,
} from "@/features/demo/demo-store";
import type { LocationPreset, VehicleCategory } from "@/features/demo/types";
import { useSessionStore } from "@/stores/session-store";
import { FleetMap } from "@/components/maps/fleet-map";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { OTPInput } from "@/components/shared/otp-input";
import { TripCompletedPopup } from "@/components/shared/trip-completed-popup";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/shared/toast";
import { formatCurrency, formatDistance, cn } from "@/lib/utils";

function triggerHaptic(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore on browsers without vibration permission
    }
  }
}

export function RidefyPassengerRideExperience({
  preferActiveRide = false,
}: {
  preferActiveRide?: boolean;
}) {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const companies = useDemoStore((s) => s.companies);
  const passengers = useDemoStore((s) => s.passengers);
  const drivers = useDemoStore((s) => s.drivers);
  const vehicles = useDemoStore((s) => s.vehicles);
  const bookings = useDemoStore((s) => s.bookings);

  const createBooking = useDemoStore((s) => s.createBooking);
  const cancelBooking = useDemoStore((s) => s.cancelBooking);
  const verifyPickupOtpAndStart = useDemoStore((s) => s.verifyPickupOtpAndStart);
  const completeTripAndCollectPayment = useDemoStore((s) => s.completeTripAndCollectPayment);
  const triggerSos = useDemoStore((s) => s.triggerSos);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const currentPassenger =
    passengers.find((p) => p.email === session?.user.email) ??
    passengers.find((p) => p.tenantSlug === tenantSlug) ??
    passengers[0];

  const tenantLocations = React.useMemo(() => {
    const scoped = LOCATION_PRESETS.filter((l) => l.tenantSlug === tenantSlug);
    return scoped.length >= 2 ? scoped : LOCATION_PRESETS;
  }, [tenantSlug]);

  const activeBooking = React.useMemo(
    () =>
      bookings.find(
        (b) =>
          b.passengerId === currentPassenger?.id &&
          b.status !== "completed" &&
          b.status !== "cancelled"
      ) ?? null,
    [bookings, currentPassenger?.id]
  );

  const [pickupId, setPickupId] = React.useState<string>(tenantLocations[0]?.id ?? "");
  const [destinationId, setDestinationId] = React.useState<string>(
    tenantLocations[1]?.id ?? tenantLocations[0]?.id ?? ""
  );
  const [bookingType, setBookingType] = React.useState<"instant" | "scheduled">("instant");
  const [scheduledAt, setScheduledAt] = React.useState("2026-12-15T17:30");
  const [selectedCategory, setSelectedCategory] = React.useState<VehicleCategory>("Ridefy XL");

  const [viewMode, setViewMode] = React.useState<"select" | "ride">("select");
  const [sosConfirmOpen, setSosConfirmOpen] = React.useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = React.useState(false);
  const [otpModalOpen, setOtpModalOpen] = React.useState(false);
  const [otpInput, setOtpInput] = React.useState("");
  const [hapticAlertBookingId, setHapticAlertBookingId] = React.useState<string | null>(null);
  const [offerClockNow, setOfferClockNow] = React.useState(() => Date.now());
  const [completedPopup, setCompletedPopup] = React.useState<{
    code: string;
    routeLabel: string;
    distanceKm: number;
    fareAmount: number;
    coinsEarned: number;
  } | null>(null);
  const notifiedNearIds = React.useRef<Set<string>>(new Set());
  const notifiedAcceptedIds = React.useRef<Set<string>>(new Set());
  const watchedActiveIdRef = React.useRef<string | null>(null);
  const celebratedCompletedIds = React.useRef<Set<string>>(new Set());

  const effectiveViewMode =
    preferActiveRide && activeBooking ? "ride" : activeBooking ? "ride" : viewMode;

  React.useEffect(() => {
    if (activeBooking?.id) {
      watchedActiveIdRef.current = activeBooking.id;
    }
  }, [activeBooking?.id]);

  // Detect when our tracked ride completes (including from Driver tab) and show animated green-tick popup
  React.useEffect(() => {
    const watchedId = watchedActiveIdRef.current;
    if (!watchedId) return;
    const finished = bookings.find((b) => b.id === watchedId && b.status === "completed");
    if (finished && !celebratedCompletedIds.current.has(finished.id)) {
      celebratedCompletedIds.current.add(finished.id);
      watchedActiveIdRef.current = null;
      triggerHaptic([120, 60, 180]);
      setCompletedPopup({
        code: finished.code,
        routeLabel: `${finished.pickup.label} → ${finished.destination.label}`,
        distanceKm: finished.distanceKm,
        fareAmount: finished.estimatedFare,
        coinsEarned: finished.coinsAwarded ?? Math.max(15, Math.round(finished.estimatedFare * 0.1)),
      });
    }
  }, [bookings]);

  React.useEffect(() => {
    if (activeBooking?.status !== "requested") return;
    const t = setInterval(() => setOfferClockNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [activeBooking?.status]);

  const pickupLocation: LocationPreset =
    tenantLocations.find((l) => l.id === pickupId) ?? tenantLocations[0]!;
  const destinationLocation: LocationPreset =
    tenantLocations.find((l) => l.id === destinationId) ??
    tenantLocations[1] ??
    tenantLocations[0]!;

  const distanceKm = Math.max(1.8, computeHaversineKm(pickupLocation, destinationLocation));
  const { arrivalEtaMinutes, tripDurationMinutes } = estimateFareAndEta(
    distanceKm,
    selectedCategory
  );
  const selectedRate =
    VEHICLE_CATEGORY_RATES.find((r) => r.category === selectedCategory) ??
    VEHICLE_CATEGORY_RATES[0]!;

  const isRideView = effectiveViewMode === "ride" && activeBooking;
  const shownPickup = isRideView ? activeBooking.pickup : pickupLocation;
  const shownDestination = isRideView ? activeBooking.destination : destinationLocation;
  const shownRoute = isRideView
    ? activeBooking.routeCoordinates
    : buildRoutePolyline(
        [pickupLocation.lat, pickupLocation.lng],
        [destinationLocation.lat, destinationLocation.lng],
        10
      );

  const tenantDrivers = drivers.filter(
    (d) => d.tenantSlug === tenantSlug && d.activeStatus === "active"
  );
  const assignedDriver =
    isRideView && activeBooking.driverId
      ? drivers.find((d) => d.id === activeBooking.driverId) ?? null
      : null;
  const assignedVehicle =
    isRideView && activeBooking.vehicleId
      ? vehicles.find((v) => v.id === activeBooking.vehicleId) ?? null
      : null;

  // Live distance between Driver's current GPS position and Passenger's pickup/destination
  const driverDistanceKm = React.useMemo(() => {
    if (!isRideView || !assignedDriver) return null;
    const target =
      activeBooking.status === "in_progress"
        ? activeBooking.destination
        : activeBooking.pickup;
    return computeHaversineKm(assignedDriver.currentLocation, target);
  }, [isRideView, assignedDriver, activeBooking]);

  const distanceText = React.useMemo(() => {
    if (driverDistanceKm === null) return "";
    const formatted =
      driverDistanceKm < 1
        ? `${Math.max(50, Math.round(driverDistanceKm * 1000))} m`
        : `${driverDistanceKm.toFixed(1)} km`;
    return activeBooking?.status === "in_progress"
      ? `${formatted} left to drop`
      : `${formatted} away from you`;
  }, [driverDistanceKm, activeBooking?.status]);

  // Dashed approach line connecting Driver's live location -> Passenger Pickup
  const liveApproachLine = React.useMemo(() => {
    if (!isRideView || !assignedDriver) return [];
    if (activeBooking.status !== "assigned" && activeBooking.status !== "arrived") return [];
    return buildRoutePolyline(
      [assignedDriver.currentLocation.lat, assignedDriver.currentLocation.lng],
      [activeBooking.pickup.lat, activeBooking.pickup.lng],
      6
    );
  }, [isRideView, assignedDriver, activeBooking]);

  // Notify Passenger with haptic pulse when Driver accepts the ride
  React.useEffect(() => {
    if (!isRideView || !assignedDriver || activeBooking.status !== "assigned") return;
    if (!notifiedAcceptedIds.current.has(activeBooking.id)) {
      notifiedAcceptedIds.current.add(activeBooking.id);
      triggerHaptic(90);
      toast({
        title: `${assignedDriver.fullName} accepted your ride!`,
        description: `Seeing live location on the map (${distanceText || "approaching"}).`,
        intent: "success",
      });
    }
  }, [isRideView, assignedDriver, activeBooking, distanceText, toast]);

  // Trigger near-pickup notification + haptic vibration once when driver gets close (<= 0.7 km or arrived)
  React.useEffect(() => {
    if (!isRideView || !assignedDriver) return;
    if (activeBooking.status !== "assigned" && activeBooking.status !== "arrived") return;

    const isNear =
      activeBooking.status === "arrived" ||
      (driverDistanceKm !== null && driverDistanceKm <= 0.7);

    if (isNear && !notifiedNearIds.current.has(activeBooking.id)) {
      notifiedNearIds.current.add(activeBooking.id);
      setHapticAlertBookingId(activeBooking.id);
      triggerHaptic([160, 80, 160, 80, 220]);
      toast({
        title: `${assignedDriver.fullName} is nearby!`,
        description: `Only ${
          driverDistanceKm !== null && driverDistanceKm < 1
            ? `${Math.max(50, Math.round(driverDistanceKm * 1000))} m`
            : `${driverDistanceKm?.toFixed(1) ?? "0.3"} km`
        } away · Share OTP ${activeBooking.pickupOtp}`,
        intent: "success",
      });
    }
  }, [isRideView, assignedDriver, activeBooking, driverDistanceKm, toast]);

  const progressPct = React.useMemo(() => {
    if (!isRideView) return 0;
    if (activeBooking.status === "requested" || activeBooking.status === "searching") return 8;
    if (activeBooking.status === "assigned") return 28;
    if (activeBooking.status === "arrived") return 46;
    if (activeBooking.status === "in_progress") {
      const total = Math.max(1, activeBooking.routeCoordinates.length - 1);
      return Math.min(95, Math.max(50, Math.round((activeBooking.routeProgressIndex / total) * 100)));
    }
    return 100;
  }, [isRideView, activeBooking]);

  const stageLabel = React.useMemo(() => {
    if (!isRideView) return "";
    switch (activeBooking.status) {
      case "requested":
      case "searching":
        return "Waiting for a nearby driver to accept...";
      case "assigned":
        return assignedDriver
          ? `${assignedDriver.fullName} accepted · ${distanceText}`
          : "Driver is on the way";
      case "arrived":
        return "Your driver has arrived at pickup!";
      case "in_progress":
        return `On your ride · ${distanceText}`;
      default:
        return "Ride updated";
    }
  }, [isRideView, activeBooking, assignedDriver, distanceText]);

  const activeOtpString = isRideView
    ? activeBooking.status === "in_progress"
      ? activeBooking.dropOtp
      : activeBooking.pickupOtp
    : "4829";

  const showNearAlertBanner = Boolean(
    isRideView &&
      assignedDriver &&
      (activeBooking.status === "arrived" ||
        hapticAlertBookingId === activeBooking.id ||
        (driverDistanceKm !== null && driverDistanceKm <= 0.7))
  );

  const handleSwap = () => {
    setPickupId(destinationId);
    setDestinationId(pickupId);
  };

  const handleBook = () => {
    if (pickupLocation.id === destinationLocation.id) {
      toast({
        title: "Choose a different drop location",
        description: "Pickup and drop cannot be the same place.",
        intent: "warning",
      });
      return;
    }

    const created = createBooking({
      tenantSlug,
      passengerId: currentPassenger?.id ?? "px_01",
      pickup: pickupLocation,
      destination: destinationLocation,
      vehicleCategory: selectedCategory,
      bookingType,
      scheduledAt: bookingType === "scheduled" ? scheduledAt : null,
      autoAssignDemoDriver: false,
    });
    setViewMode("ride");
    triggerHaptic(50);
    const offeredName = created.offeredDriverId
      ? drivers.find((d) => d.id === created.offeredDriverId)?.fullName ?? "nearby driver"
      : "nearby drivers";
    toast({
      title: `Ride request sent (${created.code}) · +10 Coins!`,
      description: `Waiting for ${offeredName} to accept (25s window).`,
      intent: "info",
    });
  };

  const handleOtpAdvance = () => {
    if (!activeBooking) return;
    if (activeBooking.status === "in_progress") {
      const res = completeTripAndCollectPayment(activeBooking.id);
      if (!res.ok) {
        toast({ title: "Could not complete ride", description: res.error, intent: "error" });
        return;
      }
      setOtpModalOpen(false);
      setOtpInput("");
      setViewMode("select");
    } else {
      const res = verifyPickupOtpAndStart(activeBooking.id, otpInput);
      if (!res.ok) {
        toast({ title: "Wrong code", description: res.error, intent: "error" });
        return;
      }
      setOtpModalOpen(false);
      setOtpInput("");
      triggerHaptic(80);
      toast({ title: "Code verified · Your ride has started!", intent: "success" });
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Full-Screen Tamil Nadu Map */}
      <div className="fixed inset-0 z-0">
        <FleetMap
          pickup={shownPickup}
          destination={shownDestination}
          drivers={assignedDriver ? [assignedDriver] : tenantDrivers}
          assignedDriverId={assignedDriver?.id ?? null}
          routeCoordinates={shownRoute}
          approachCoordinates={liveApproachLine}
          driverDistanceKm={driverDistanceKm}
          etaMinutes={isRideView ? activeBooking.etaMinutes : arrivalEtaMinutes}
          heightClassName="h-full w-full"
          fullBleed={true}
          showSimulatorControls={true}
        />
      </div>

      {/* Top-Left Floating Live Status Chip */}
      {isRideView && (
        <div className="fixed left-4 top-32 z-20 hidden sm:block">
          <div className="rounded-full border border-[var(--line)] bg-[var(--card)]/95 px-4 py-2 text-[13px] font-semibold text-[var(--ink)] shadow-[0_6px_24px_rgba(19,33,28,0.12)]">
            {stageLabel}
          </div>
        </div>
      )}

      {/* Top-Right Floating Emergency SOS Pill */}
      <button
        type="button"
        onClick={() => setSosConfirmOpen(true)}
        className="fixed right-4 top-20 z-25 inline-flex h-11 items-center gap-2 rounded-full bg-[#b42318] px-4.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(180,35,24,0.4)] transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        <ShieldAlert className="h-4 w-4" />
        Emergency SOS
      </button>

      {/* Bottom Floating Booking & Live Ride Dock */}
      <div className="fixed bottom-4 left-1/2 z-30 max-h-[65vh] w-[min(980px,calc(100%-24px))] -translate-x-1/2 overflow-y-auto rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[0_18px_60px_rgba(19,33,28,0.22)] sm:p-6">
        {effectiveViewMode === "select" && (
          <div>
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif-editorial text-[26px] font-medium leading-tight tracking-[-0.02em] text-[var(--ink)]">
                  Where do you want to go?
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  1. Pick your locations &nbsp;·&nbsp; 2. Choose a vehicle &nbsp;·&nbsp; 3. Tap Book Ride
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1.5 text-xs font-bold text-[#b45309]">
                  <Coins className="h-3.5 w-3.5 text-[#f59e0b]" />
                  {currentPassenger?.rewardCoins ?? 0} Coins
                </span>
                {activeBooking && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setViewMode("ride")}
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Show Active Ride ({activeBooking.code})
                  </Button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setBookingType((t) => (t === "instant" ? "scheduled" : "instant"))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] cursor-pointer"
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  {bookingType === "instant" ? "Book Now" : "Book Later"}
                </button>
              </div>
            </div>

            {bookingType === "scheduled" && (
              <div className="mb-3 flex items-center gap-3 rounded-[14px] bg-[var(--paper)] px-3.5 py-2 text-xs">
                <span className="font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Pickup Time
                </span>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="bg-transparent font-medium text-[var(--ink)] focus:outline-none"
                />
              </div>
            )}

            {/* Simple Pickup <-> Drop Selector */}
            <div className="grid grid-cols-1 items-center gap-2.5 md:grid-cols-[1fr_auto_1fr_auto]">
              <label className="m-0 flex h-[54px] items-center gap-2.5 rounded-[16px] bg-[var(--paper)] px-4 focus-within:ring-2 focus-within:ring-[var(--ink)]">
                <span className="text-[11px] font-bold uppercase tracking-[0.8px] text-[var(--acc)]">
                  Pickup
                </span>
                <select
                  value={pickupId}
                  onChange={(e) => setPickupId(e.target.value)}
                  aria-label="Pickup location"
                  className="w-full bg-transparent text-sm font-medium text-[var(--ink)] focus:outline-none"
                >
                  {tenantLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap pickup and drop locations"
                className="mx-auto hidden h-10 w-10 place-items-center rounded-full bg-[var(--soft)] text-[var(--ink)] transition-colors hover:bg-[#dad4c5] md:grid cursor-pointer"
              >
                <ArrowUpDown className="h-4 w-4" />
              </button>

              <label className="m-0 flex h-[54px] items-center gap-2.5 rounded-[16px] bg-[var(--paper)] px-4 focus-within:ring-2 focus-within:ring-[var(--ink)]">
                <span className="text-[11px] font-bold uppercase tracking-[0.8px] text-[#b42318]">
                  Drop
                </span>
                <select
                  value={destinationId}
                  onChange={(e) => setDestinationId(e.target.value)}
                  aria-label="Drop location"
                  className="w-full bg-transparent text-sm font-medium text-[var(--ink)] focus:outline-none"
                >
                  {tenantLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="hidden rounded-full bg-[var(--soft)] px-4 py-2.5 text-[13px] font-semibold text-[var(--ink)] whitespace-nowrap md:block">
                {formatDistance(distanceKm, company?.distanceUnit)} · {tripDurationMinutes} min
              </div>
            </div>

            {/* Perforated Vehicle Ticket Cards */}
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2 pt-1">
              {VEHICLE_CATEGORY_RATES.map((rate) => {
                const est = estimateFareAndEta(distanceKm, rate.category);
                const selected = selectedCategory === rate.category;
                return (
                  <button
                    key={rate.category}
                    type="button"
                    onClick={() => setSelectedCategory(rate.category)}
                    className={cn(
                      "ridefy-ticket w-[205px] shrink-0 rounded-[18px] border-[1.5px] px-4 pb-3 pt-3.5 text-left transition-all duration-150 cursor-pointer",
                      selected
                        ? "border-[var(--acc)] bg-[var(--acc)] text-[var(--on)]"
                        : "border-transparent bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--line)]"
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <Image
                        src={rate.photoUrl}
                        alt={rate.label}
                        width={60}
                        height={34}
                        className="h-9 w-16 rounded-[6px] object-contain"
                      />
                      <span
                        className={cn(
                          "text-xs",
                          selected ? "text-[var(--on)]/90" : "text-[var(--muted)]"
                        )}
                      >
                        {est.arrivalEtaMinutes} min away
                      </span>
                    </div>
                    <b className="mt-1.5 block text-[15px]">{rate.label}</b>
                    <span
                      className={cn(
                        "text-xs",
                        selected ? "text-[var(--on)]/80" : "text-[var(--muted)]"
                      )}
                    >
                      {rate.capacity} seats · {rate.description.split("·")[0]}
                    </span>
                    <div
                      className={cn(
                        "my-2.5 -mx-4 border-t-[1.5px] border-dashed",
                        selected ? "border-white/30" : "border-[var(--line)]"
                      )}
                    />
                    <div className="font-serif-editorial text-[24px] leading-none tabular-nums">
                      {formatCurrency(est.estimatedFare, company?.currency)}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Book Action Row */}
            <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--muted)]">
                <span>
                  Pay by cash, UPI, or company bill ·{" "}
                  <strong className="text-[var(--ink)]">{company?.name}</strong>
                </span>
                <span className="rounded-full bg-[var(--soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)]">
                  Driver accepts within 25s
                </span>
              </div>
              <Button size="lg" onClick={handleBook}>
                Book {selectedRate.label}
              </Button>
            </div>
          </div>
        )}

        {isRideView && activeBooking.status === "requested" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-editorial text-[26px] font-medium text-[var(--ink)]">
                Looking for a driver near you...
              </h2>
              <span className="font-mono text-xs font-semibold text-[var(--muted)]">
                {activeBooking.code}
              </span>
            </div>
            {(() => {
              const offeredDrv = activeBooking.offeredDriverId
                ? drivers.find((d) => d.id === activeBooking.offeredDriverId)
                : null;
              const secsLeft = activeBooking.offerExpiresAt
                ? Math.max(0, Math.ceil((activeBooking.offerExpiresAt - offerClockNow) / 1000))
                : 0;
              return (
                <div className="mt-2 flex flex-wrap items-center gap-4 py-1">
                  <span className="text-[13px] text-[var(--muted)]">
                    {offeredDrv
                      ? `Waiting for ${offeredDrv.fullName} to accept (${secsLeft}s left before redirecting to next driver)`
                      : "Waiting for an available driver or dispatcher to accept..."}
                  </span>
                  <div className="relative h-1.5 min-w-[160px] flex-1 overflow-hidden rounded-full bg-[var(--soft)]">
                    <span className="ridefy-pulse-bar absolute inset-y-0 w-1/3 rounded-full bg-[var(--acc)]" />
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setCancelConfirmOpen(true)}
                  >
                    Cancel Request
                  </Button>
                </div>
              );
            })()}
          </div>
        )}

        {isRideView && activeBooking.status !== "requested" && (
          <div className="space-y-4">
            {/* Near-Pickup Haptic & Notification Banner */}
            {showNearAlertBanner && assignedDriver && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] border border-[var(--acc)] bg-[var(--acc)] px-4 py-2.5 text-[var(--on)]">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                  <BellRing className="h-4 w-4 shrink-0 animate-bounce" />
                  <span>
                    {assignedDriver.fullName} is nearby ({distanceText})! Please be ready at{" "}
                    {activeBooking.pickup.label} with code {activeBooking.pickupOtp}.
                  </span>
                </div>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
                  Notification + Haptic Sent
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-[260px_1fr_250px]">
              {/* Driver Details + Number Plate */}
              <div className="flex items-center gap-3.5">
                {assignedDriver ? (
                  <Image
                    src={assignedDriver.avatarUrl}
                    alt={assignedDriver.fullName}
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-full border border-[var(--line)] bg-white"
                  />
                ) : (
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[var(--acc)] font-serif-editorial text-2xl text-[var(--on)]">
                    D
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-semibold text-[var(--ink)]">
                    {assignedDriver?.fullName ?? "Waiting for Driver"}
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    {assignedDriver
                      ? `${assignedDriver.rating} ★ · ${assignedDriver.totalTrips} rides`
                      : `Booking ${activeBooking.code} sent`}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                    <span>{assignedVehicle?.makeModel ?? activeBooking.vehicleCategory}</span>
                    <span className="rounded-[6px] border-[1.5px] border-[var(--ink)] bg-[var(--card)] px-2 py-0.5 font-mono text-[11px] font-bold tracking-[1.2px] text-[var(--ink)]">
                      {assignedVehicle?.registrationPlate ?? activeBooking.code}
                    </span>
                  </div>
                </div>
              </div>

              {/* Distance + ETA + Progress Line */}
              <div>
                <div className="flex flex-wrap items-baseline gap-3">
                  <div className="font-serif-editorial text-[38px] leading-none tracking-[-0.03em] text-[var(--ink)] tabular-nums">
                    {activeBooking.etaMinutes > 0 ? (
                      <>
                        {activeBooking.etaMinutes}
                        <small className="ml-1.5 font-sans text-[14px] font-normal tracking-normal text-[var(--muted)]">
                          min away
                        </small>
                      </>
                    ) : (
                      <>
                        {activeBooking.status === "arrived"
                          ? "Arrived"
                          : formatCurrency(activeBooking.estimatedFare, company?.currency)}
                      </>
                    )}
                  </div>
                  {distanceText && (
                    <span className="rounded-full bg-[var(--soft)] px-3 py-1 text-xs font-semibold text-[var(--ink)]">
                      {distanceText}
                    </span>
                  )}
                </div>

                <div className="relative my-3 h-7">
                  <div className="absolute inset-x-0 top-3.5 h-[3px] rounded-full bg-[var(--soft)]" />
                  <div
                    className="absolute left-0 top-3.5 h-[3px] rounded-full bg-[var(--ink)] transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                  <span className="absolute -left-0.5 top-2 h-3.5 w-3.5 rounded-full border-[3px] border-[var(--ink)] bg-[var(--card)]" />
                  <span className="absolute -right-0.5 top-2 h-3.5 w-3.5 rounded-[3px] border-[3px] border-[var(--ink)] bg-[var(--card)]" />
                  <span
                    className="absolute top-0.5 grid h-7 w-7 -translate-x-1/2 place-items-center rounded-full bg-[var(--acc)] text-[var(--on)] transition-all duration-500"
                    style={{ left: `${progressPct}%` }}
                  >
                    <Navigation className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="flex justify-between text-xs text-[var(--muted)]">
                  <span className="truncate max-w-[115px]">{activeBooking.pickup.label}</span>
                  <span className="font-semibold text-[var(--ink)]">
                    {activeBooking.status === "assigned"
                      ? "Driver coming to you"
                      : activeBooking.status === "arrived"
                        ? "Driver at pickup"
                        : activeBooking.status === "in_progress"
                          ? "On your ride"
                          : "Finding driver"}
                  </span>
                  <span className="truncate max-w-[115px]">{activeBooking.destination.label}</span>
                </div>
              </div>

              {/* Simple 4-Digit Pickup Code OR In-Progress Status + Easy Buttons */}
              <div>
                {activeBooking.status === "in_progress" ? (
                  <div className="mb-2.5 rounded-[14px] bg-[#dcfce7]/70 px-3.5 py-2.5 text-xs text-[#166534]">
                    <p className="font-bold">On the way to destination</p>
                    <p className="mt-0.5">
                      No end OTP needed — driver collects{" "}
                      <strong>{formatCurrency(activeBooking.estimatedFare, company?.currency)}</strong>{" "}
                      at drop.
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="mb-1.5 text-xs font-medium text-[var(--muted)]">
                      Share this 4-digit Pickup OTP with your driver
                    </p>
                    <div className="flex gap-1.5">
                      {activeOtpString.split("").map((digit, i) => (
                        <span
                          key={i}
                          className="grid h-12 flex-1 place-items-center rounded-[12px] bg-[var(--acc)] font-serif-editorial text-2xl text-[var(--on)]"
                        >
                          {digit}
                        </span>
                      ))}
                    </div>
                  </>
                )}
                <div className="mt-2.5 flex gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="flex-1 px-2"
                    onClick={() =>
                      toast({
                        title: "Calling driver (Demo)",
                        description: assignedDriver
                          ? `Dialing ${assignedDriver.fullName} (${assignedDriver.phone})`
                          : "Waiting for driver",
                        intent: "info",
                      })
                    }
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    Call
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="flex-1 px-2"
                    onClick={() =>
                      toast({
                        title: "Message sent to driver",
                        description: "Driver notified: 'I am waiting at the pickup point.'",
                        intent: "info",
                      })
                    }
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Message
                  </Button>
                  {(activeBooking.status === "assigned" ||
                    activeBooking.status === "arrived") && (
                    <Button
                      type="button"
                      size="sm"
                      className="flex-1 px-2"
                      onClick={() => {
                        setOtpInput(activeBooking.pickupOtp);
                        setOtpModalOpen(true);
                      }}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Start
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="px-3"
                    onClick={() => setCancelConfirmOpen(true)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <TripCompletedPopup
        open={Boolean(completedPopup)}
        onOpenChange={(open) => {
          if (!open) {
            setCompletedPopup(null);
            setViewMode("select");
          }
        }}
        role="passenger"
        bookingCode={completedPopup?.code ?? ""}
        routeLabel={completedPopup?.routeLabel ?? ""}
        distanceKm={completedPopup?.distanceKm ?? 0}
        fareAmount={completedPopup?.fareAmount ?? 0}
        currency={company?.currency}
        coinsEarned={completedPopup?.coinsEarned ?? 0}
        totalCoins={currentPassenger?.rewardCoins ?? 0}
        actionLabel="Book Another Ride"
        onAction={() => setViewMode("select")}
      />

      {/* Simple OTP Dialog */}
      <Dialog open={otpModalOpen} onOpenChange={setOtpModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {activeBooking?.status === "in_progress"
                ? "Complete Your Ride"
                : "Start Your Ride"}
            </DialogTitle>
            <DialogDescription>
              Enter the 4-digit code to {activeBooking?.status === "in_progress" ? "finish" : "start"} ride{" "}
              {activeBooking?.code}. (Demo code: <strong className="font-mono">{activeOtpString}</strong>)
            </DialogDescription>
          </DialogHeader>
          <OTPInput length={4} value={otpInput} onChange={setOtpInput} />
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOtpModalOpen(false)}>
              Close
            </Button>
            <Button onClick={handleOtpAdvance} disabled={otpInput.length < 4}>
              <CheckCircle2 className="h-4 w-4" />
              {activeBooking?.status === "in_progress" ? "Complete Ride" : "Start Ride"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={cancelConfirmOpen}
        onOpenChange={setCancelConfirmOpen}
        title={`Cancel ride ${activeBooking?.code ?? ""}?`}
        description="This cancels your current ride request."
        confirmLabel="Cancel Ride"
        destructive={true}
        onConfirm={() => {
          if (activeBooking) {
            cancelBooking(activeBooking.id, "Cancelled by passenger");
            setViewMode("select");
            toast({ title: "Ride cancelled", intent: "info" });
          }
        }}
      />

      <ConfirmDialog
        open={sosConfirmOpen}
        onOpenChange={setSosConfirmOpen}
        title="Send Emergency SOS Alert?"
        description="Alerts safety support and emergency contacts with your current ride location."
        confirmLabel="Send Emergency SOS"
        destructive={true}
        onConfirm={() => {
          triggerHaptic([200, 100, 200]);
          triggerSos({
            tenantSlug,
            bookingCode: activeBooking?.code ?? null,
            triggeredByName: currentPassenger?.fullName ?? "Arun Prakash",
            triggeredByRole: "passenger",
            lat: shownPickup.lat,
            lng: shownPickup.lng,
            address: shownPickup.address,
          });
          toast({
            title: "Emergency SOS alert sent",
            intent: "error",
          });
        }}
      />
    </div>
  );
}
