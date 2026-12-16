"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Building2, CheckCircle2 } from "lucide-react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { useDemoStore } from "@/features/demo/demo-store";
import { VEHICLE_CATEGORY_RATES } from "@/features/demo/seed-data";
import { resolveSafeTenantAccent } from "@/lib/utils/branding";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/shared/toast";
import { cn } from "@/lib/utils";

const STEPS = [
  "Identity",
  "Branding",
  "Fleet",
  "Access",
  "Rules",
  "Comms",
  "Confirm",
];

export default function CompanyOnboardingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const addCompany = useDemoStore((s) => s.addCompany);

  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState("");
  const [industry, setIndustry] = React.useState("Technology");
  const [website, setWebsite] = React.useState("https://example-corp.com");
  const [contactEmail, setContactEmail] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("+1 408 555 0110");
  const [accentColor, setAccentColor] = React.useState("var(--acc)");
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([
    "Ridefy Go",
    "Ridefy Sedan",
    "Ridefy XL",
  ]);
  const [departmentsCsv, setDepartmentsCsv] = React.useState("Engineering, Operations, Executive");
  const [allowInstant, setAllowInstant] = React.useState(true);
  const [allowScheduled, setAllowScheduled] = React.useState(true);
  const [autoAssign, setAutoAssign] = React.useState(true);
  const [voiceFallback, setVoiceFallback] = React.useState(true);
  const [smsLabel, setSmsLabel] = React.useState("Demo Enterprise SMS Gateway");

  const slug =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "new-enterprise";

  const handleLaunch = () => {
    if (!name.trim() || !contactEmail.trim()) {
      toast({ title: "Company name and contact email are required", intent: "warning" });
      setStep(0);
      return;
    }

    const created = addCompany({
      slug,
      name: name.trim(),
      industry,
      website,
      contactEmail: contactEmail.trim(),
      contactPhone,
      logoUrl: "/assets/companies/microsoft.svg",
      accentColor: resolveSafeTenantAccent(accentColor),
      currency: "INR",
      distanceUnit: "km",
      timezone: "Asia/Kolkata",
      planTier: "enterprise",
      status: "active",
      monthlyBudget: 50000,
      departments: departmentsCsv
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean),
      bookingRules: {
        allowInstantBooking: allowInstant,
        allowScheduledBooking: allowScheduled,
        autoAssignNearestDriver: autoAssign,
        requirePickupOtp: true,
        requireDropOtp: true,
      },
      commsConfig: {
        smsProviderLabel: smsLabel,
        voiceOtpFallback: voiceFallback,
        automatedArrivalAlerts: true,
      },
    });

    toast({
      title: `Created workspace ${created.name}`,
      description: "Opening organization dashboard...",
      intent: "success",
    });
    router.push(`/company/${created.slug}/dashboard`);
  };

  return (
    <WorkspaceShell
      allowedRoles={["super_admin", "company_admin"]}
      headerTitle="7-Step Company Onboarding Wizard"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Stepper */}
        <div className="grid grid-cols-7 gap-1.5">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={cn(
                "rounded-[10px] border px-2 py-2 text-center text-[11px] font-medium transition-colors cursor-pointer",
                step === idx
                  ? "border-[var(--acc)] bg-[var(--soft)] text-[var(--acc)]"
                  : idx < step
                    ? "border-[#CBEBD4] bg-[var(--soft)] text-[var(--acc)]"
                    : "border-[var(--line)] bg-white text-[var(--muted)]"
              )}
            >
              <span className="block font-mono text-[10px]">0{idx + 1}</span>
              <span className="truncate block">{label}</span>
            </button>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[var(--acc)]" />
              Step {step + 1}: {STEPS[step]}
            </CardTitle>
            <CardDescription>
              Configure an independent multi-tenant transportation workspace.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {step === 0 && (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="ob-name">Company Name</Label>
                    <Input
                      id="ob-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Stanford Medical Center"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ob-ind">Industry</Label>
                    <Select
                      id="ob-ind"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                    >
                      <option value="Technology">Technology</option>
                      <option value="Healthcare">Healthcare / Hospital</option>
                      <option value="University">University / Education</option>
                      <option value="Financial Services">Financial Services</option>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="ob-email">Admin Email</Label>
                    <Input
                      id="ob-email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="ops@company.com"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ob-phone">Phone</Label>
                    <Input
                      id="ob-phone"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ob-web">Website</Label>
                    <Input
                      id="ob-web"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="ob-accent">Primary Accent Color (WCAG Validated)</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="ob-accent"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                    />
                    <span
                      className="h-10 w-12 rounded-[10px] border border-[var(--line)]"
                      style={{ backgroundColor: resolveSafeTenantAccent(accentColor) }}
                    />
                  </div>
                </div>
                <div className="rounded-[12px] border border-[var(--line)] bg-[var(--paper)] p-4 text-xs">
                  <p className="font-semibold text-[var(--ink)]">
                    Login Identity Preview: /company/{slug}/dashboard
                  </p>
                  <p className="mt-1 text-[var(--muted)]">
                    Tenant workspace will display {name || "Your Organization"} with isolated URL and validated accent.
                  </p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {VEHICLE_CATEGORY_RATES.map((rate) => {
                  const checked = selectedCategories.includes(rate.category);
                  return (
                    <button
                      key={rate.category}
                      type="button"
                      onClick={() =>
                        setSelectedCategories((prev) =>
                          checked ? prev.filter((c) => c !== rate.category) : [...prev, rate.category]
                        )
                      }
                      className={cn(
                        "rounded-[10px] border p-3 text-left text-xs cursor-pointer",
                        checked
                          ? "border-[var(--acc)] bg-[var(--soft)] text-[var(--acc)]"
                          : "border-[var(--line)] bg-white text-[var(--ink)]"
                      )}
                    >
                      <p className="font-semibold">{rate.label}</p>
                      <p className="text-[11px] opacity-80">{rate.description}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-2">
                <Label htmlFor="ob-depts">Authorized Departments (comma-separated)</Label>
                <Input
                  id="ob-depts"
                  value={departmentsCsv}
                  onChange={(e) => setDepartmentsCsv(e.target.value)}
                />
              </div>
            )}

            {step === 4 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-[10px] border border-[var(--line)] p-3">
                  <span className="text-xs font-medium">Instant On-Demand Bookings</span>
                  <Switch checked={allowInstant} onCheckedChange={setAllowInstant} />
                </div>
                <div className="flex items-center justify-between rounded-[10px] border border-[var(--line)] p-3">
                  <span className="text-xs font-medium">Scheduled Commuter Bookings</span>
                  <Switch checked={allowScheduled} onCheckedChange={setAllowScheduled} />
                </div>
                <div className="flex items-center justify-between rounded-[10px] border border-[var(--line)] p-3">
                  <span className="text-xs font-medium">Auto-Assign Nearest Driver</span>
                  <Switch checked={autoAssign} onCheckedChange={setAutoAssign} />
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ob-sms">SMS Gateway Adapter Profile</Label>
                  <Input
                    id="ob-sms"
                    value={smsLabel}
                    onChange={(e) => setSmsLabel(e.target.value)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-[10px] border border-[var(--line)] p-3">
                  <span className="text-xs font-medium">Enable Voice OTP Fallback</span>
                  <Switch checked={voiceFallback} onCheckedChange={setVoiceFallback} />
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-2 rounded-[12px] border border-[var(--line)] bg-[var(--paper)] p-4 text-xs">
                <p className="font-semibold text-[var(--ink)]">Ready to provision {name || "Workspace"}</p>
                <p>Slug: /company/{slug}/dashboard</p>
                <p>Industry: {industry}</p>
                <p>Fleet Categories: {selectedCategories.join(", ")}</p>
                <p>Departments: {departmentsCsv}</p>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[var(--line)] pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              {step < STEPS.length - 1 ? (
                <Button type="button" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
                  Next Step
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="button" onClick={handleLaunch}>
                  <CheckCircle2 className="h-4 w-4" />
                  Create Organization Workspace
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </WorkspaceShell>
  );
}
