"use client";

import * as React from "react";
import { CreditCard } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast";
import type { PlanTier } from "@/types/domain";

export default function SuperAdminSubscriptionsPage() {
  const { toast } = useToast();
  const companies = useDemoStore((s) => s.companies);
  const updateCompany = useDemoStore((s) => s.updateCompany);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Subscription Management
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Configure tenant SaaS plan tiers and fleet quota allowances.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {companies.map((c) => (
          <Card key={c.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <CreditCard className="h-4 w-4 text-[var(--acc)]" />
                  {c.name}
                </CardTitle>
                <StatusBadge label={c.status} intent={c.status === "active" ? "success" : "danger"} />
              </div>
              <CardDescription>{c.industry}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3">
              <span className="text-xs text-[var(--muted)]">Subscription Tier</span>
              <Select
                value={c.planTier}
                onChange={(e) => {
                  const tier = e.target.value as PlanTier;
                  updateCompany(c.slug, { planTier: tier });
                  toast({ title: `${c.name} updated to ${tier}`, intent: "success" });
                }}
                className="w-40"
              >
                <option value="starter">Starter</option>
                <option value="enterprise">Enterprise</option>
                <option value="custom">Custom</option>
              </Select>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
