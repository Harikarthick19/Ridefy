"use client";

import * as React from "react";
import { PhoneCall, ShieldAlert, Siren } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useToast } from "@/components/shared/toast";

export default function PassengerSosPage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const sosIncidents = useDemoStore((s) => s.sosIncidents);
  const bookings = useDemoStore((s) => s.bookings);
  const passengers = useDemoStore((s) => s.passengers);
  const triggerSos = useDemoStore((s) => s.triggerSos);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const currentPassenger =
    passengers.find((p) => p.email === session?.user.email) ??
    passengers.find((p) => p.tenantSlug === tenantSlug) ??
    passengers[0];
  const activeRide = bookings.find(
    (b) => b.tenantSlug === tenantSlug && b.status !== "completed" && b.status !== "cancelled"
  );
  const myIncidents = sosIncidents.filter((s) => s.tenantSlug === tenantSlug);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const handleActivateSos = () => {
    const pos = activeRide?.pickup ?? {
      lat: 11.0183,
      lng: 76.9688,
      address: "Gandhipuram, Coimbatore, Tamil Nadu",
    };
    triggerSos({
      tenantSlug,
      bookingCode: activeRide?.code ?? null,
      triggeredByName: currentPassenger?.fullName ?? "Priya Kapoor",
      triggeredByRole: "passenger",
      lat: pos.lat,
      lng: pos.lng,
      address: pos.address,
    });
    toast({
      title: "SOS Alert Broadcast (Demo)",
      description: "Live alert sent to Dispatcher Incidents and Company Admin SOS center.",
      intent: "error",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border-[#b42318] bg-[#f7e1df]/40">
        <CardHeader>
          <div className="flex items-center gap-2">
            <StatusBadge label="Demo Emergency Workflow" intent="danger" />
          </div>
          <CardTitle className="flex items-center gap-2 text-xl text-[var(--ink)]">
            <ShieldAlert className="h-5 w-5 text-[#b42318]" />
            Emergency SOS Assistance
          </CardTitle>
          <CardDescription>
            Activating SOS immediately alerts your organization&apos;s security desk and active fleet dispatcher with your current trip location.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1 text-xs text-[#4B5059]">
            <p>
              <span className="font-semibold text-[var(--ink)]">Emergency Contact:</span>{" "}
              {currentPassenger?.emergencyContact ?? "Corporate Security Desk"}
            </p>
            <p>
              <span className="font-semibold text-[var(--ink)]">Active Booking:</span>{" "}
              {activeRide ? `${activeRide.code} (${activeRide.pickup.label})` : "No active trip"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="destructive" size="lg" onClick={() => setConfirmOpen(true)}>
              <Siren className="h-4 w-4" />
              Activate Demo SOS
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() =>
                toast({
                  title: "Simulated Helpline Call",
                  description: "Connecting to Corporate Security Desk (demo mode).",
                  intent: "info",
                })
              }
            >
              <PhoneCall className="h-4 w-4" />
              Call Security Desk
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>SOS Incident Log ({tenantSlug})</CardTitle>
          <CardDescription>
            Live status updates as Dispatchers or Company Admins acknowledge and resolve incidents.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {myIncidents.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--muted)]">No SOS incidents recorded.</p>
          ) : (
            myIncidents.map((inc) => (
              <div
                key={inc.id}
                className="rounded-[12px] border border-[var(--line)] bg-white p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={inc.status.toUpperCase()}
                      intent={
                        inc.status === "active"
                          ? "danger"
                          : inc.status === "acknowledged"
                            ? "warning"
                            : "success"
                      }
                    />
                    <span className="text-sm font-semibold text-[var(--ink)]">
                      {inc.triggeredByName}
                    </span>
                    {inc.bookingCode && (
                      <span className="font-mono text-xs text-[var(--muted)]">{inc.bookingCode}</span>
                    )}
                  </div>
                  <span className="font-mono text-xs text-[var(--muted)]">
                    {inc.location.lat.toFixed(4)}, {inc.location.lng.toFixed(4)}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)]">{inc.location.address}</p>
                <ul className="space-y-1 text-xs text-[#4B5059]">
                  {inc.notes.map((n, i) => (
                    <li key={i}>• {n}</li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Trigger Demo SOS Emergency Alert?"
        description="This creates a live critical SOS incident visible immediately in Dispatcher Incidents and Company Admin SOS."
        confirmLabel="Send SOS Alert"
        destructive={true}
        onConfirm={handleActivateSos}
      />
    </div>
  );
}
