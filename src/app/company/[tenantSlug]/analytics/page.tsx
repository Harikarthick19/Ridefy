"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useDemoStore } from "@/features/demo/demo-store";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDistance } from "@/lib/utils";
import { Activity, Car, CreditCard, Route } from "lucide-react";

const MONTHLY_SERIES = [
  { month: "Jul", trips: 310, spend: 9240 },
  { month: "Aug", trips: 365, spend: 10850 },
  { month: "Sep", trips: 412, spend: 12190 },
  { month: "Oct", trips: 448, spend: 13400 },
  { month: "Nov", trips: 492, spend: 14680 },
  { month: "Dec", trips: 528, spend: 15890 },
];

export default function CompanyAnalyticsPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const companies = useDemoStore((s) => s.companies);
  const bookings = useDemoStore((s) => s.bookings);
  const drivers = useDemoStore((s) => s.drivers);
  const vehicles = useDemoStore((s) => s.vehicles);

  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const tenantBookings = bookings.filter((b) => b.tenantSlug === tenantSlug);
  const tenantDrivers = drivers.filter((d) => d.tenantSlug === tenantSlug);
  const tenantVehicles = vehicles.filter((v) => v.tenantSlug === tenantSlug);

  const totalKm = tenantBookings.reduce((s, b) => s + b.distanceKm, 0);
  const totalSpend = tenantBookings
    .filter((b) => b.status !== "cancelled")
    .reduce((s, b) => s + b.estimatedFare, 0);
  const cancelledCount = tenantBookings.filter((b) => b.status === "cancelled").length;
  const cancelRate =
    tenantBookings.length > 0
      ? `${((cancelledCount / tenantBookings.length) * 100).toFixed(1)}%`
      : "0.0%";

  const driverUtilization = tenantDrivers.map((d) => ({
    name: d.fullName.split(" ")[0],
    trips: d.totalTrips,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Transportation Analytics · {company?.name ?? tenantSlug}
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Monthly expenditure, trip volume, cancellation rate, and fleet utilization.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Tracked Live Trips"
          value={tenantBookings.length}
          subtitle={`Cancel rate: ${cancelRate}`}
          icon={Activity}
          accent="blue"
        />
        <StatCard
          title="Total Distance"
          value={formatDistance(totalKm, company?.distanceUnit)}
          subtitle="Active demo session"
          icon={Route}
          accent="green"
        />
        <StatCard
          title="Live Session Spend"
          value={formatCurrency(totalSpend, company?.currency)}
          subtitle="Authorized bookings"
          icon={CreditCard}
          accent="amber"
        />
        <StatCard
          title="Fleet Readiness"
          value={`${tenantVehicles.filter((v) => v.availability !== "maintenance").length}/${tenantVehicles.length}`}
          subtitle="Vehicles operational"
          icon={Car}
          accent="slate"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>6-Month Expenditure Trend (Demo Baseline)</CardTitle>
            <CardDescription>Monthly corporate mobility spend across departments.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <YAxis tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="spend"
                  stroke="var(--acc)"
                  fill="var(--soft)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Driver Utilization (Completed Trips)</CardTitle>
            <CardDescription>Cumulative completed rides per driver in {tenantSlug}.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={driverUtilization}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <YAxis tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <Tooltip />
                <Bar dataKey="trips" fill="var(--acc)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
