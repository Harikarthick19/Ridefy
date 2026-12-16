"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, MapPin, XCircle } from "lucide-react";
import { OFFER_WINDOW_MS, useDemoStore } from "@/features/demo/demo-store";
import type { BookingRecord, DriverRecord } from "@/features/demo/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast";
import { formatCurrency, formatDistance } from "@/lib/utils";

export function DriverOfferCard({
  booking,
  driver,
  currency = "INR",
  distanceUnit = "km",
  disabled = false,
}: {
  booking: BookingRecord;
  driver: DriverRecord;
  currency?: string;
  distanceUnit?: "km" | "mi";
  disabled?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const passengers = useDemoStore((s) => s.passengers);
  const acceptRideOffer = useDemoStore((s) => s.acceptRideOffer);
  const declineOrExpireOffer = useDemoStore((s) => s.declineOrExpireOffer);

  const [now, setNow] = React.useState(() => Date.now());

  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const totalSec = Math.round(OFFER_WINDOW_MS / 1000);
  const remainingMs = booking.offerExpiresAt ? Math.max(0, booking.offerExpiresAt - now) : 0;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const pct = booking.offerExpiresAt
    ? Math.max(0, Math.min(100, (remainingMs / OFFER_WINDOW_MS) * 100))
    : 100;

  const px = passengers.find((p) => p.id === booking.passengerId);
  const isDirectOffer = booking.offeredDriverId === driver.id;

  return (
    <Card className="border-[var(--acc)] bg-[var(--card)] shadow-[0_12px_36px_rgba(19,33,28,0.12)]">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[var(--ink)]">{booking.code}</span>
            <StatusBadge label={booking.vehicleCategory} intent="success" />
          </div>
          {isDirectOffer && booking.offerExpiresAt && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--acc)] px-3 py-1 font-mono text-xs font-bold text-[var(--on)] tabular-nums">
              <Clock className="h-3.5 w-3.5" />
              {remainingSec}s to accept
            </span>
          )}
        </div>
        <CardTitle className="text-xl">
          {booking.pickup.label} → {booking.destination.label}
        </CardTitle>
        <CardDescription>
          Passenger: <strong className="text-[var(--ink)]">{px?.fullName ?? "Passenger"}</strong> ·{" "}
          {formatDistance(booking.distanceKm, distanceUnit)} · Fare{" "}
          <strong className="text-[var(--ink)]">
            {formatCurrency(booking.estimatedFare, currency)}
          </strong>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-1.5 rounded-[14px] bg-[var(--paper)] p-3 text-xs">
          <p className="flex items-center gap-1.5 font-medium text-[var(--ink)]">
            <MapPin className="h-3.5 w-3.5 text-[var(--acc)]" />
            Pickup: {booking.pickup.address}
          </p>
          <p className="flex items-center gap-1.5 font-medium text-[var(--ink)]">
            <MapPin className="h-3.5 w-3.5 text-[#b42318]" />
            Drop: {booking.destination.address}
          </p>
        </div>

        {/* 25-second shrinking countdown bar */}
        {isDirectOffer && booking.offerExpiresAt && (
          <div className="space-y-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--soft)]">
              <div
                className="h-full rounded-full bg-[var(--acc)] transition-all duration-200"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              Auto-redirects to another driver if not accepted within {totalSec} seconds.
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <Button
            size="lg"
            className="flex-1"
            disabled={disabled || (isDirectOffer && remainingSec <= 0)}
            onClick={() => {
              acceptRideOffer(booking.id, driver.id);
              toast({
                title: `Accepted ride ${booking.code}`,
                description: "Passenger notified. Proceed to pickup location.",
                intent: "success",
              });
              router.push("/driver/active-trip");
            }}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isDirectOffer && booking.offerExpiresAt
              ? `Accept Ride (${remainingSec}s)`
              : "Accept Ride"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={() => {
              declineOrExpireOffer(booking.id, driver.id, "declined");
              toast({
                title: "Request declined",
                description: "Redirected offer to the next available driver.",
                intent: "info",
              });
            }}
          >
            <XCircle className="h-4 w-4" />
            Decline
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
