"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDemoStore } from "@/features/demo/demo-store";
import { FleetMap } from "@/components/maps/fleet-map";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

const SEVEN_DAY_SERIES = [
  { day: "Mon", value: 2800 },
  { day: "Tue", value: 3900 },
  { day: "Wed", value: 3400 },
  { day: "Thu", value: 5200 },
  { day: "Fri", value: 6100 },
  { day: "Sat", value: 7300 },
  { day: "Sun", value: 6420 },
];

export default function CompanyDashboardPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const companies = useDemoStore((s) => s.companies);
  const drivers = useDemoStore((s) => s.drivers);
  const passengers = useDemoStore((s) => s.passengers);
  const vehicles = useDemoStore((s) => s.vehicles);
  const bookings = useDemoStore((s) => s.bookings);
  const complaints = useDemoStore((s) => s.complaints);

  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const tenantDrivers = drivers.filter((d) => d.tenantSlug === tenantSlug);
  const tenantPassengers = passengers.filter((p) => p.tenantSlug === tenantSlug);
  const tenantVehicles = vehicles.filter((v) => v.tenantSlug === tenantSlug);
  const tenantBookings = bookings.filter((b) => b.tenantSlug === tenantSlug);
  const openComplaints = complaints.filter(
    (c) => c.tenantSlug === tenantSlug && c.status !== "resolved"
  ).length;

  const activeRides = tenantBookings.filter(
    (b) => b.status === "assigned" || b.status === "arrived" || b.status === "in_progress"
  );
  const availableDrivers = tenantDrivers.filter(
    (d) => d.activeStatus === "active" && d.availability === "available"
  );
  const onlineVehicles = tenantVehicles.filter((v) => v.availability !== "maintenance").length;
  const monthlySpend =
    tenantPassengers.reduce((sum, p) => sum + p.totalSpend, 0) +
    tenantBookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + b.estimatedFare, 0);

  const featuredRide = activeRides[0] ?? tenantBookings[0] ?? null;

  return (
    <div className="space-y-7">
      {/* Ridefy Studio Big KPI Hero */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--muted)]">Monthly transportation expenditure</p>
          <p className="font-serif-editorial text-[52px] sm:text-[64px] leading-none tracking-[-0.04em] text-[var(--ink)] tabular-nums">
            {formatCurrency(monthlySpend, company?.currency)}
          </p>
        </div>
        <p className="text-[13px] text-[var(--muted)]">
          {tenantBookings.length} bookings &nbsp;/&nbsp; {onlineVehicles} of {tenantVehicles.length}{" "}
          vehicles online &nbsp;/&nbsp; {openComplaints} open complaints
        </p>
      </div>

      {/* Editorial 6-Metric Hairline Bar */}
      <div className="grid grid-cols-2 border-y border-[var(--line)] border-t-[var(--ink)] sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Active rides", val: activeRides.length },
          { label: "Available drivers", val: availableDrivers.length },
          { label: "Total vehicles", val: tenantVehicles.length },
          { label: "Passengers", val: tenantPassengers.length },
          { label: "Today's bookings", val: tenantBookings.length },
          { label: "Open complaints", val: openComplaints },
        ].map((item, idx) => (
          <div
            key={item.label}
            className="border-b border-r border-[var(--line)] py-4 px-4 first:pl-0 last:border-r-0 lg:border-b-0"
            style={{ paddingLeft: idx === 0 ? 0 : undefined }}
          >
            <span className="text-[11px] text-[var(--muted)]">{item.label}</span>
            <b className="mt-1 block font-serif-editorial text-[32px] font-normal leading-none tabular-nums">
              {item.val}
            </b>
          </div>
        ))}
      </div>

      {/* Last 7 Days Editorial Chart + Live Fleet Map */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-editorial text-[22px] font-medium">Last 7 days</h3>
            <span className="text-xs text-[var(--muted)]">{tenantSlug}.mobility</span>
          </div>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SEVEN_DAY_SERIES}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#68726c" }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--acc)"
                  strokeWidth={2.5}
                  fill="var(--acc)"
                  fillOpacity={0.1}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-serif-editorial text-[22px] font-medium">Live Fleet Map</h3>
              <p className="text-xs text-[var(--muted)]">
                Real OpenStreetMap telemetry scoped to {company?.name}
              </p>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link href={`/company/${tenantSlug}/tracking`}>Full Map</Link>
            </Button>
          </div>
          <FleetMap
            pickup={featuredRide?.pickup ?? null}
            destination={featuredRide?.destination ?? null}
            drivers={tenantDrivers.filter((d) => d.activeStatus === "active")}
            assignedDriverId={featuredRide?.driverId ?? null}
            routeCoordinates={featuredRide?.routeCoordinates ?? []}
            etaMinutes={featuredRide?.etaMinutes ?? null}
            heightClassName="h-[260px]"
            showSimulatorControls={true}
          />
        </div>
      </div>

      {/* Live Activity Table */}
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-serif-editorial text-[22px] font-medium">Live operational activity</h3>
          <Button asChild variant="secondary" size="sm">
            <Link href={`/company/${tenantSlug}/bookings`}>All Bookings</Link>
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--ink)] text-left text-[11px] uppercase tracking-[1px] text-[var(--muted)]">
                <th className="px-2.5 py-3">Booking</th>
                <th className="px-2.5 py-3">Route</th>
                <th className="px-2.5 py-3">Driver</th>
                <th className="px-2.5 py-3">Fare</th>
                <th className="px-2.5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {tenantBookings.slice(0, 5).map((b) => {
                const drv = b.driverId ? drivers.find((d) => d.id === b.driverId) : null;
                return (
                  <tr key={b.id}>
                    <td className="px-2.5 py-3.5 font-mono text-xs font-semibold">{b.code}</td>
                    <td className="px-2.5 py-3.5">
                      {b.pickup.label} to {b.destination.label}
                    </td>
                    <td className="px-2.5 py-3.5 text-xs">{drv?.fullName ?? "Awaiting"}</td>
                    <td className="px-2.5 py-3.5 font-serif-editorial text-lg">
                      {formatCurrency(b.estimatedFare, company?.currency)}
                    </td>
                    <td className="px-2.5 py-3.5">
                      <span className="inline-block rounded-[5px] border-[1.5px] border-[var(--ink)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[1px]">
                        {b.status.replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
