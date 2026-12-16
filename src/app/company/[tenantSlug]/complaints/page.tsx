"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, MessageSquareWarning } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/shared/toast";

export default function CompanyComplaintsPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { toast } = useToast();
  const complaints = useDemoStore((s) => s.complaints);
  const updateComplaintStatus = useDemoStore((s) => s.updateComplaintStatus);

  const tenantComplaints = complaints.filter((c) => c.tenantSlug === tenantSlug);
  const [notes, setNotes] = React.useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Complaints Resolution
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Triage and resolve ride complaints submitted within {tenantSlug}.
        </p>
      </div>

      {tenantComplaints.length === 0 ? (
        <Card className="p-10 text-center text-sm text-[var(--muted)]">
          No complaints recorded for this organization.
        </Card>
      ) : (
        <div className="space-y-3">
          {tenantComplaints.map((cmp) => (
            <Card key={cmp.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MessageSquareWarning className="h-4 w-4 text-[#9a5b13]" />
                    {cmp.subject}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <StatusBadge label={cmp.priority} intent="neutral" showDot={false} />
                    <StatusBadge
                      label={cmp.status}
                      intent={cmp.status === "resolved" ? "success" : "warning"}
                    />
                  </div>
                </div>
                <CardDescription>
                  Booking <span className="font-mono">{cmp.bookingCode}</span> · Reporter:{" "}
                  {cmp.reporterName} · Category: {cmp.category}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <p className="text-[#4B5059]">{cmp.description}</p>
                {cmp.status !== "resolved" ? (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      value={notes[cmp.id] ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [cmp.id]: e.target.value }))
                      }
                      placeholder="Add resolution note..."
                      className="h-9 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateComplaintStatus(cmp.id, "investigating");
                        toast({ title: "Marked investigating", intent: "info" });
                      }}
                    >
                      Investigate
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        updateComplaintStatus(
                          cmp.id,
                          "resolved",
                          notes[cmp.id]?.trim() || "Resolved by Company Admin."
                        );
                        toast({ title: "Complaint resolved", intent: "success" });
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Resolve
                    </Button>
                  </div>
                ) : (
                  <p className="rounded-[8px] bg-[var(--soft)] px-3 py-2 text-[var(--acc)]">
                    Resolution: {cmp.resolutionNote}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
