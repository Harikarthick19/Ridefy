"use client";

import * as React from "react";
import { MapPin } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import type { BookingRecord } from "@/features/demo/types";
import { useSessionStore } from "@/stores/session-store";
import { SearchFilter } from "@/components/shared/search-filter";
import { ProfilePanel } from "@/components/shared/profile-panel";
import { TripTimeline } from "@/components/shared/trip-timeline";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency, formatDistance, cn } from "@/lib/utils";

export default function PassengerTripsPage() {
  const session = useSessionStore((s) => s.session);
  const bookings = useDemoStore((s) => s.bookings);
  const passengers = useDemoStore((s) => s.passengers);
  const drivers = useDemoStore((s) => s.drivers);
  const companies = useDemoStore((s) => s.companies);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const currentPassenger =
    passengers.find((p) => p.email === session?.user.email) ??
    passengers.find((p) => p.tenantSlug === tenantSlug) ??
    passengers[0];

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [selected, setSelected] = React.useState<BookingRecord | null>(null);

  const myTrips = bookings.filter((b) => {
    if (b.passengerId !== currentPassenger?.id && b.tenantSlug !== tenantSlug) return false;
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-editorial text-[42px] sm:text-[46px] font-medium leading-none tracking-[-0.03em] text-[var(--ink)]">
          My Trips
        </h1>
        <p className="mt-1.5 text-[14px] text-[var(--muted)]">
          All your rides with{" "}
          <span className="font-medium text-[var(--ink)]">{company?.name ?? tenantSlug}</span>
        </p>
      </div>

      {/* 4-column summary strip */}
      <div className="grid grid-cols-2 border-y border-[var(--line)] border-t-[var(--ink)] md:grid-cols-4">
        <div className="border-b border-r border-[var(--line)] py-5 pr-4 md:border-b-0">
          <span className="text-xs text-[var(--muted)]">Total Rides</span>
          <b className="mt-1 block font-serif-editorial text-[38px] font-normal leading-none tracking-[-0.03em] tabular-nums">
            {currentPassenger?.totalTrips ?? myTrips.length}
          </b>
        </div>
        <div className="border-b border-[var(--line)] py-5 pl-5 md:border-b-0 md:border-r">
          <span className="text-xs text-[var(--muted)]">Spent</span>
          <b className="mt-1 block font-serif-editorial text-[38px] font-normal leading-none tracking-[-0.03em] tabular-nums">
            {formatCurrency(currentPassenger?.totalSpend ?? 0, company?.currency)}
          </b>
        </div>
        <div className="border-r border-[var(--line)] py-5 pr-4 md:pl-5">
          <span className="text-xs text-[var(--muted)]">Distance</span>
          <b className="mt-1 block font-serif-editorial text-[38px] font-normal leading-none tracking-[-0.03em] tabular-nums">
            {formatDistance(currentPassenger?.totalKm ?? 0, company?.distanceUnit)}
          </b>
        </div>
        <div className="py-5 pl-5">
          <span className="text-xs text-[var(--muted)]">Reward Coins</span>
          <b className="mt-1 block font-serif-editorial text-[38px] font-normal leading-none tracking-[-0.03em] text-[#b45309] tabular-nums">
            {currentPassenger?.rewardCoins ?? 0}
          </b>
        </div>
      </div>

      <SearchFilter
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search booking code, pickup, or destination..."
        filterValue={statusFilter}
        onFilterChange={setStatusFilter}
        filterOptions={[
          { label: "All Trips", value: "all" },
          { label: "In Progress", value: "in_progress" },
          { label: "Assigned", value: "assigned" },
          { label: "Completed", value: "completed" },
          { label: "Cancelled", value: "cancelled" },
        ]}
        onReset={() => {
          setSearch("");
          setStatusFilter("all");
        }}
      />

      {/* Boarding-Pass Ticket Stubs (.stub) */}
      {myTrips.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No matching trips"
          description="Clear the filter or book a new ride from Book Ride."
        />
      ) : (
        <div className="space-y-3">
          {myTrips.map((trip) => {
            const dt = new Date(trip.createdAt);
            const day = String(dt.getDate()).padStart(2, "0");
            const month = dt.toLocaleString("en-US", { month: "short" });
            const drv = trip.driverId ? drivers.find((d) => d.id === trip.driverId) : null;
            return (
              <button
                key={trip.id}
                type="button"
                onClick={() => setSelected(trip)}
                className="grid w-full grid-cols-[64px_1fr] items-center gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--card)] px-5 py-4 text-left transition-all hover:border-[var(--ink)]/35 sm:grid-cols-[90px_1fr_auto] sm:gap-6 sm:px-6 cursor-pointer"
              >
                <div className="text-center font-serif-editorial text-[32px] leading-none text-[var(--ink)]">
                  {day}
                  <small className="mt-1 block font-sans text-[11px] font-medium uppercase tracking-[1.5px] text-[var(--muted)]">
                    {month}
                  </small>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--ink)]">
                    <span className="truncate">{trip.pickup.label}</span>
                    <span
                      aria-hidden="true"
                      className="hidden h-0 flex-1 max-w-[70px] border-t-[1.5px] border-dashed border-[var(--muted)] sm:block"
                    />
                    <span className="truncate">{trip.destination.label}</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {trip.code} · {trip.vehicleCategory} /{" "}
                    {formatDistance(trip.distanceKm, company?.distanceUnit)}
                    {drv ? ` · ${drv.fullName}` : ""}
                  </p>
                </div>

                <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:block sm:text-right">
                  <b className="block font-serif-editorial text-[24px] font-medium leading-none text-[var(--ink)] tabular-nums">
                    {formatCurrency(trip.estimatedFare, company?.currency)}
                  </b>
                  {trip.coinsAwarded && (
                    <span className="mt-1 block text-[11px] font-bold text-[#b45309]">
                      +{trip.coinsAwarded} coins
                    </span>
                  )}
                  <span
                    className={cn(
                      "mt-1.5 inline-block -rotate-3 rounded-[5px] border-[1.5px] border-[var(--ink)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[1px]",
                      trip.status === "cancelled" && "opacity-50"
                    )}
                  >
                    {trip.status.replace("_", " ")}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <ProfilePanel
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Journey ${selected.code}` : ""}
        subtitle={selected ? `${selected.pickup.label} → ${selected.destination.label}` : ""}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="rounded-[5px] border-[1.5px] border-[var(--ink)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[1px]">
                {selected.status.replace("_", " ")}
              </span>
              <span className="font-serif-editorial text-2xl font-medium">
                {formatCurrency(selected.estimatedFare, company?.currency)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-[14px] bg-[var(--paper)] p-3.5">
                <p className="text-[var(--muted)]">Pickup OTP</p>
                <p className="mt-1 font-serif-editorial text-2xl">{selected.pickupOtp}</p>
              </div>
              <div className="rounded-[14px] bg-[#fef3c7] p-3.5">
                <p className="text-[#92400e]">Reward Coins</p>
                <p className="mt-1 font-serif-editorial text-2xl text-[#b45309]">
                  +{selected.coinsAwarded ?? 10}
                </p>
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
    </div>
  );
}
