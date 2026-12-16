"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { CreditCard, Download } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast";
import { formatCurrency } from "@/lib/utils";

export default function CompanyBillingPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { toast } = useToast();
  const companies = useDemoStore((s) => s.companies);
  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];

  const invoices = [
    { id: "INV-2026-12", period: "December 2026 (Projected)", amount: 15890, status: "upcoming" },
    { id: "INV-2026-11", period: "November 2026", amount: 14680, status: "paid" },
    { id: "INV-2026-10", period: "October 2026", amount: 13400, status: "paid" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Billing &amp; Subscription · {company?.name ?? tenantSlug}
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Enterprise plan billing summary and monthly transportation statements.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[var(--acc)]" />
              Plan: {company?.planTier.toUpperCase() ?? "ENTERPRISE"}
            </CardTitle>
            <CardDescription>
              Monthly corporate budget limit:{" "}
              {formatCurrency(company?.monthlyBudget ?? 85000, company?.currency)}
            </CardDescription>
          </div>
          <StatusBadge label="Active Subscription" intent="success" />
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Statement History (Demo)</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-[var(--line)]">
          {invoices.map((inv) => (
            <div
              key={inv.id}
              className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-[var(--ink)]">{inv.id}</p>
                <p className="text-xs text-[var(--muted)]">{inv.period}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold tabular-nums">
                  {formatCurrency(inv.amount, company?.currency)}
                </span>
                <StatusBadge
                  label={inv.status}
                  intent={inv.status === "paid" ? "success" : "info"}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast({
                      title: `Downloaded ${inv.id} (Demo)`,
                      description: "Invoice PDF export will connect to billing backend.",
                      intent: "info",
                    })
                  }
                >
                  <Download className="h-3.5 w-3.5" />
                  Receipt
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
