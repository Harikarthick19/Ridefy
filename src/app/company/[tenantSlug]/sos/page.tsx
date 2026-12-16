"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Siren } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast";

export default function CompanySosPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { toast } = useToast();
  const sosIncidents = useDemoStore((s) => s.sosIncidents);
  const acknowledgeSos = useDemoStore((s) => s.acknowledgeSos);
  const resolveSos = useDemoStore((s) => s.resolveSos);

  const incidents = sosIncidents.filter((s) => s.tenantSlug === tenantSlug);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          SOS Incident Response · {tenantSlug}
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Emergency escalations triggered by passengers or drivers within this tenant.
        </p>
      </div>

      {incidents.length === 0 ? (
        <Card className="p-10 text-center text-sm text-[var(--muted)]">
          No SOS incidents recorded for {tenantSlug}.
        </Card>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => (
            <Card key={inc.id} className={inc.status === "active" ? "border-[#b42318]" : ""}>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Siren className="h-4 w-4 text-[#b42318]" />
                    {inc.triggeredByName} ({inc.triggeredByRole})
                  </CardTitle>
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
                </div>
                <CardDescription>
                  {inc.location.address} · {inc.location.lat.toFixed(4)}, {inc.location.lng.toFixed(4)}
                  {inc.bookingCode ? ` · Booking ${inc.bookingCode}` : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-1 text-xs text-[#4B5059]">
                  {inc.notes.map((n, i) => (
                    <li key={i}>• {n}</li>
                  ))}
                </ul>
                <div className="flex gap-2">
                  {inc.status === "active" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        acknowledgeSos(inc.id, "Company Admin");
                        toast({ title: "SOS acknowledged", intent: "warning" });
                      }}
                    >
                      Acknowledge Alert
                    </Button>
                  )}
                  {inc.status !== "resolved" && (
                    <Button
                      size="sm"
                      onClick={() => {
                        resolveSos(inc.id, "Cleared with fleet safety protocol.");
                        toast({ title: "Incident resolved", intent: "success" });
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Resolve Incident
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
