"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useDemoStore } from "@/features/demo/demo-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/shared/toast";
import { cn } from "@/lib/utils";

const ACCENT_SWATCHES = [
  { color: "#0f3d31", label: "Pine" },
  { color: "#1f1f1f", label: "Ink" },
  { color: "#6d1f33", label: "Wine" },
  { color: "#1b2b4a", label: "Navy" },
];

export default function CompanySettingsPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { toast } = useToast();
  const companies = useDemoStore((s) => s.companies);
  const updateCompany = useDemoStore((s) => s.updateCompany);

  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];

  const [name, setName] = React.useState(company?.name ?? "");
  const [contactEmail, setContactEmail] = React.useState(company?.contactEmail ?? "");
  const [currency, setCurrency] = React.useState(company?.currency ?? "INR");
  const [distanceUnit, setDistanceUnit] = React.useState<"km" | "mi">(
    company?.distanceUnit ?? "km"
  );
  const [allowInstant, setAllowInstant] = React.useState(
    company?.bookingRules.allowInstantBooking ?? true
  );
  const [autoAssign, setAutoAssign] = React.useState(
    company?.bookingRules.autoAssignNearestDriver ?? false
  );
  const [voiceFallback, setVoiceFallback] = React.useState(
    company?.commsConfig.voiceOtpFallback ?? true
  );

  if (!company) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompany(company.slug, {
      name: name.trim() || company.name,
      contactEmail: contactEmail.trim(),
      currency,
      distanceUnit,
      bookingRules: {
        ...company.bookingRules,
        allowInstantBooking: allowInstant,
        autoAssignNearestDriver: autoAssign,
      },
      commsConfig: {
        ...company.commsConfig,
        voiceOtpFallback: voiceFallback,
      },
    });
    toast({ title: "Settings saved", intent: "success" });
  };

  return (
    <form onSubmit={handleSave} className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {/* Brand Box matching Ridefy */}
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
        <h3 className="font-serif-editorial text-[22px] font-medium">Brand</h3>
        <div className="space-y-1.5">
          <Label htmlFor="st-bname">Business name</Label>
          <Input
            id="st-bname"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              updateCompany(company.slug, { name: e.target.value || company.name });
            }}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="st-email">Operations email</Label>
          <Input
            id="st-email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
          />
        </div>
        <div>
          <Label>Accent</Label>
          <div className="mt-2 flex items-center gap-3">
            {ACCENT_SWATCHES.map((sw) => {
              const active = company.accentColor.toLowerCase() === sw.color.toLowerCase();
              return (
                <button
                  key={sw.color}
                  type="button"
                  aria-label={sw.label}
                  title={sw.label}
                  onClick={() => {
                    updateCompany(company.slug, { accentColor: sw.color });
                    toast({ title: `Accent switched to ${sw.label}`, intent: "info" });
                  }}
                  className={cn(
                    "h-10 w-10 rounded-full transition-all cursor-pointer",
                    active && "ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--card)]"
                  )}
                  style={{ backgroundColor: sw.color }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Pricing & Policy Box */}
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
        <h3 className="font-serif-editorial text-[22px] font-medium">Pricing and policies</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="st-curr">Currency</Label>
            <Select id="st-curr" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="st-unit">Distance unit</Label>
            <Select
              id="st-unit"
              value={distanceUnit}
              onChange={(e) => setDistanceUnit(e.target.value as "km" | "mi")}
            >
              <option value="km">Kilometers (km)</option>
              <option value="mi">Miles (mi)</option>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs font-medium">Allow instant bookings</span>
          <Switch checked={allowInstant} onCheckedChange={setAllowInstant} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">Auto-assign nearest driver</span>
          <Switch checked={autoAssign} onCheckedChange={setAutoAssign} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">Voice OTP fallback (FastAPI hook)</span>
          <Switch checked={voiceFallback} onCheckedChange={setVoiceFallback} />
        </div>

        <Button type="submit" size="lg" className="mt-2 w-full">
          Save changes
        </Button>
      </div>
    </form>
  );
}
