"use client";

import * as React from "react";
import { useDemoStore } from "@/features/demo/demo-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast";

export default function SuperAdminSupportPage() {
  const { toast } = useToast();
  const supportTickets = useDemoStore((s) => s.supportTickets);
  const updateSupportTicket = useDemoStore((s) => s.updateSupportTicket);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Enterprise Support Desk
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Cross-tenant configuration requests and onboarding tickets.
        </p>
      </div>

      <div className="space-y-3">
        {supportTickets.map((t) => (
          <Card key={t.id}>
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base">{t.subject}</CardTitle>
                <StatusBadge
                  label={t.status.replace("_", " ")}
                  intent={t.status === "resolved" ? "success" : "warning"}
                />
              </div>
              <CardDescription>
                {t.tenantName} · Priority: {t.priority}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              {t.status !== "resolved" && (
                <Button
                  size="sm"
                  onClick={() => {
                    updateSupportTicket(t.id, "resolved");
                    toast({ title: `Resolved ticket ${t.id}`, intent: "success" });
                  }}
                >
                  Mark Resolved
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
