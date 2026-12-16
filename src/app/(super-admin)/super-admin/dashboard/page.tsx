"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Activity, ArrowUpRight, Building2, Car, ShieldCheck, Siren } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SuperAdminDashboardPage() {
  const companies = useDemoStore((s) => s.companies);
  const drivers = useDemoStore((s) => s.drivers);
  const vehicles = useDemoStore((s) => s.vehicles);
  const bookings = useDemoStore((s) => s.bookings);
  const sosIncidents = useDemoStore((s) => s.sosIncidents);
  const auditLogs = useDemoStore((s) => s.auditLogs);

  const activeSosCount = sosIncidents.filter((s) => s.status !== "resolved").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Sarbajira Platform Overview
            </h2>
            <StatusBadge label="Multi-Tenant SaaS" intent="info" />
          </div>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            Cross-organization governance, subscription tiers, and telemetry health.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/super-admin/organizations">All Organizations</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/company/onboarding">
              Onboard Organization
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Organizations"
          value={companies.filter((c) => c.status === "active").length}
          subtitle={`${companies.length} total tenants`}
          icon={Building2}
          accent="blue"
        />
        <StatCard
          title="Platform Fleet"
          value={vehicles.length}
          subtitle={`${drivers.length} onboarded drivers`}
          icon={Car}
          accent="green"
        />
        <StatCard
          title="Tracked Bookings"
          value={bookings.length}
          subtitle="Across all tenants"
          icon={Activity}
          accent="amber"
        />
        <StatCard
          title="Open SOS Alerts"
          value={activeSosCount}
          subtitle="Requires escalation review"
          icon={Siren}
          accent={activeSosCount > 0 ? "red" : "slate"}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Tenant Workspaces</CardTitle>
            <CardDescription>Open any company workspace directly to inspect operations.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-[var(--line)]">
            {companies.map((c) => (
              <div
                key={c.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <Image
                    src={c.logoUrl}
                    alt={c.name}
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-[9px] border border-[var(--line)] bg-white p-1"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">{c.name}</p>
                    <p className="text-xs text-[var(--muted)]">{c.industry}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={c.status}
                    intent={c.status === "active" ? "success" : "warning"}
                  />
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/company/${c.slug}/dashboard`}>Open Workspace</Link>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[var(--acc)]" />
              Recent Audit Trail
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="rounded-[10px] border border-[var(--line)] p-3 text-xs">
                <p className="font-semibold text-[var(--ink)]">{log.action}</p>
                <p className="mt-0.5 text-[var(--muted)]">
                  {log.actor} · {log.target}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
