"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDemoStore } from "@/features/demo/demo-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SuperAdminAnalyticsPage() {
  const companies = useDemoStore((s) => s.companies);
  const bookings = useDemoStore((s) => s.bookings);
  const drivers = useDemoStore((s) => s.drivers);

  const data = companies.map((c) => ({
    name: c.name.split(" ")[0],
    bookings: bookings.filter((b) => b.tenantSlug === c.slug).length,
    drivers: drivers.filter((d) => d.tenantSlug === c.slug).length,
  }));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Platform Usage Analytics
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Multi-tenant bookings and onboarded fleet distribution (Demo Dataset).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bookings &amp; Drivers by Organization</CardTitle>
          <CardDescription>Live breakdown from the centralized demo store.</CardDescription>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--muted)" }} />
              <YAxis tick={{ fontSize: 12, fill: "var(--muted)" }} />
              <Tooltip />
              <Bar dataKey="bookings" fill="var(--acc)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="drivers" fill="var(--acc)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
