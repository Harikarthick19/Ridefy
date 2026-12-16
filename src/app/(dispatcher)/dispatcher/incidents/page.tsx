"use client";

import * as React from "react";
import { CheckCircle2, Siren } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast";

export default function DispatcherIncidentsPage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const sosIncidents = useDemoStore((s) => s.sosIncidents);
  const complaints = useDemoStore((s) => s.complaints);
  const acknowledgeSos = useDemoStore((s) => s.acknowledgeSos);
  const resolveSos = useDemoStore((s) => s.resolveSos);
  const updateComplaintStatus = useDemoStore((s) => s.updateComplaintStatus);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const tenantSos = sosIncidents.filter((s) => s.tenantSlug === tenantSlug);
  const tenantComplaints = complaints.filter((c) => c.tenantSlug === tenantSlug);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Emergencies &amp; Operational Incidents
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Acknowledge and resolve live SOS alerts and escalated ride complaints.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Siren className="h-4 w-4 text-[#b42318]" />
            SOS Incidents
          </CardTitle>
          <CardDescription>Live safety escalations triggered by passengers or drivers.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {tenantSos.map((inc) => (
            <div
              key={inc.id}
              className="flex flex-col gap-3 rounded-[12px] border border-[var(--line)] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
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
                    {inc.triggeredByName} ({inc.triggeredByRole})
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)]">
                  {inc.location.address} · {inc.location.lat.toFixed(4)}, {inc.location.lng.toFixed(4)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {inc.status === "active" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      acknowledgeSos(inc.id, session?.user.fullName ?? "Marcus Sterling");
                      toast({ title: "SOS acknowledged", intent: "warning" });
                    }}
                  >
                    Acknowledge
                  </Button>
                )}
                {inc.status !== "resolved" && (
                  <Button
                    size="sm"
                    onClick={() => {
                      resolveSos(inc.id, "Confirmed safety with passenger and driver.");
                      toast({ title: "SOS marked resolved", intent: "success" });
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Resolve
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Escalated Complaints</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {tenantComplaints.map((cmp) => (
            <div
              key={cmp.id}
              className="flex flex-col gap-3 rounded-[12px] border border-[var(--line)] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={cmp.status}
                    intent={cmp.status === "resolved" ? "success" : "warning"}
                  />
                  <span className="text-sm font-semibold text-[var(--ink)]">{cmp.subject}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {cmp.bookingCode} · {cmp.reporterName} · {cmp.description}
                </p>
              </div>
              {cmp.status !== "resolved" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    updateComplaintStatus(cmp.id, "resolved", "Resolved by dispatch operations.");
                    toast({ title: "Complaint resolved", intent: "success" });
                  }}
                >
                  Mark Resolved
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
