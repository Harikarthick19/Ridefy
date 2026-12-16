"use client";

import * as React from "react";
import { Activity, Radio } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Switch } from "@/components/ui/switch";

const SERVICES = [
  { name: "Next.js App Router Frontend", mode: "Active", intent: "success" as const, note: "All role portals & Leaflet maps operational" },
  { name: "OpenStreetMap Tile Layer", mode: "Connected", intent: "success" as const, note: "Live OSM map rendering in client browser" },
  { name: "Python FastAPI REST Backend", mode: "Pending Integration", intent: "warning" as const, note: "Typed adapter ready via NEXT_PUBLIC_API_BASE_URL" },
  { name: "Socket.IO Telemetry Gateway", mode: "Demo Simulator", intent: "info" as const, note: "Controlled client-side GPS route simulator active" },
  { name: "SMS / Voice OTP Provider", mode: "Demo Only", intent: "warning" as const, note: "Predefined 123456 login OTP & trip OTPs" },
];

export default function SuperAdminSystemHealthPage() {
  const running = useDemoStore((s) => s.gpsSimulationRunning);
  const setRunning = useDemoStore((s) => s.setGpsSimulationRunning);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          System Health &amp; Integration Status
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Transparent runtime boundary between working frontend modules and pending backend services.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-[var(--acc)]" />
              Global Demo GPS Simulator
            </CardTitle>
            <CardDescription>
              Toggle live coordinate movement across Passenger, Dispatcher, Driver, and Company maps.
            </CardDescription>
          </div>
          <Switch checked={running} onCheckedChange={setRunning} />
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[var(--acc)]" />
            Service Adapter Matrix
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-[var(--line)]">
          {SERVICES.map((svc) => (
            <div
              key={svc.name}
              className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-[var(--ink)]">{svc.name}</p>
                <p className="text-xs text-[var(--muted)]">{svc.note}</p>
              </div>
              <StatusBadge label={svc.mode} intent={svc.intent} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
