"use client";

import * as React from "react";
import { Save } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast";

export default function SuperAdminSettingsPage() {
  const { toast } = useToast();
  const [otpTtl, setOtpTtl] = React.useState("300");
  const [enforceTenantIsolation, setEnforceTenantIsolation] = React.useState(true);
  const [demoModeBanner, setDemoModeBanner] = React.useState(true);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Global Platform Settings
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Default security and communication guardrails for Corporate Mobility.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Platform Defaults</CardTitle>
          <CardDescription>Applied across newly onboarded tenant workspaces.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="sa-ttl">Default OTP Expiry (seconds)</Label>
            <Input id="sa-ttl" value={otpTtl} onChange={(e) => setOtpTtl(e.target.value)} />
          </div>
          <div className="flex items-center justify-between rounded-[10px] border border-[var(--line)] p-3">
            <span className="text-xs font-medium">Strict Tenant Cache Isolation</span>
            <Switch checked={enforceTenantIsolation} onCheckedChange={setEnforceTenantIsolation} />
          </div>
          <div className="flex items-center justify-between rounded-[10px] border border-[var(--line)] p-3">
            <span className="text-xs font-medium">Display Demo Adapter Indicator</span>
            <Switch checked={demoModeBanner} onCheckedChange={setDemoModeBanner} />
          </div>
          <Button
            onClick={() =>
              toast({
                title: "Global defaults updated",
                description: "Saved platform policy configuration (demo).",
                intent: "success",
              })
            }
          >
            <Save className="h-4 w-4" />
            Save Global Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
