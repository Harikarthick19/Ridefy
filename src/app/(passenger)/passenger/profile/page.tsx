"use client";

import * as React from "react";
import { Save, ShieldAlert } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useToast } from "@/components/shared/toast";
import { formatCurrency, formatDistance, cn } from "@/lib/utils";

export default function PassengerProfilePage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const passengers = useDemoStore((s) => s.passengers);
  const bookings = useDemoStore((s) => s.bookings);
  const complaints = useDemoStore((s) => s.complaints);
  const sosIncidents = useDemoStore((s) => s.sosIncidents);
  const companies = useDemoStore((s) => s.companies);
  const updatePassenger = useDemoStore((s) => s.updatePassenger);
  const triggerSos = useDemoStore((s) => s.triggerSos);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const passenger =
    passengers.find((p) => p.email === session?.user.email) ??
    passengers.find((p) => p.tenantSlug === tenantSlug) ??
    passengers[0];

  const [tab, setTab] = React.useState<"history" | "complaints" | "contact">("history");
  const [phone, setPhone] = React.useState(passenger?.phone ?? "");
  const [emergencyContact, setEmergencyContact] = React.useState(
    passenger?.emergencyContact ?? ""
  );
  const [sosOpen, setSosOpen] = React.useState(false);

  if (!passenger) return null;

  const myTrips = bookings.filter((b) => b.passengerId === passenger.id);
  const myComplaints = complaints.filter((c) => c.tenantSlug === tenantSlug);
  const mySos = sosIncidents.filter((s) => s.tenantSlug === tenantSlug);
  const initial = passenger.fullName.charAt(0).toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif-editorial text-[42px] sm:text-[46px] font-medium leading-none tracking-[-0.03em] text-[var(--ink)]">
          My Profile
        </h1>
        <Button variant="destructive" size="sm" onClick={() => setSosOpen(true)}>
          <ShieldAlert className="h-4 w-4" />
          Emergency SOS
        </Button>
      </div>

      {/* Passport Identity */}
      <div className="flex items-center gap-5 pt-2">
        <div className="grid h-[88px] w-[88px] shrink-0 place-items-center rounded-full bg-[var(--acc)] font-serif-editorial text-[38px] text-[var(--on)]">
          {initial}
        </div>
        <div>
          <p className="font-serif-editorial text-[30px] leading-tight text-[var(--ink)]">
            {passenger.fullName}
          </p>
          <p className="mt-1 text-[13px] text-[var(--muted)]">
            {passenger.phone} &nbsp;/&nbsp; {passenger.department} ({passenger.passengerType})
          </p>
        </div>
      </div>

      {/* 4-column hairline stat strip */}
      <div className="grid grid-cols-2 border-y border-[var(--line)] border-t-[var(--ink)] md:grid-cols-4">
        <div className="border-b border-r border-[var(--line)] py-5 pr-4 md:border-b-0">
          <span className="text-xs text-[var(--muted)]">Total Rides</span>
          <b className="mt-1 block font-serif-editorial text-[38px] font-normal leading-none tracking-[-0.03em] tabular-nums">
            {passenger.totalTrips}
          </b>
        </div>
        <div className="border-b border-[var(--line)] py-5 pl-5 md:border-b-0 md:border-r">
          <span className="text-xs text-[var(--muted)]">Total spent</span>
          <b className="mt-1 block font-serif-editorial text-[38px] font-normal leading-none tracking-[-0.03em] tabular-nums">
            {formatCurrency(passenger.totalSpend, company?.currency)}
          </b>
        </div>
        <div className="border-r border-[var(--line)] py-5 pr-4 md:pl-5">
          <span className="text-xs text-[var(--muted)]">Distance</span>
          <b className="mt-1 block font-serif-editorial text-[38px] font-normal leading-none tracking-[-0.03em] tabular-nums">
            {formatDistance(passenger.totalKm, company?.distanceUnit)}
          </b>
        </div>
        <div className="py-5 pl-5">
          <span className="text-xs text-[var(--muted)]">Reward Coins</span>
          <b className="mt-1 block font-serif-editorial text-[38px] font-normal leading-none tracking-[-0.03em] text-[#b45309] tabular-nums">
            {passenger.rewardCoins}
          </b>
        </div>
      </div>

      {/* Pill Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "history", label: "Travel history" },
            { id: "complaints", label: "Complaints and SOS" },
            { id: "contact", label: "Contact preferences" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
              tab === t.id
                ? "bg-[var(--acc)] text-[var(--on)]"
                : "bg-[var(--soft)] text-[var(--ink)] hover:bg-[#dad4c5]"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "history" && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--ink)] text-left text-[11px] uppercase tracking-[1px] text-[var(--muted)]">
                <th className="px-2.5 py-3">Code</th>
                <th className="px-2.5 py-3">Route</th>
                <th className="px-2.5 py-3">Vehicle</th>
                <th className="px-2.5 py-3">Distance</th>
                <th className="px-2.5 py-3">Fare</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {myTrips.map((b) => (
                <tr key={b.id}>
                  <td className="px-2.5 py-4 font-mono text-xs font-semibold">{b.code}</td>
                  <td className="px-2.5 py-4">
                    {b.pickup.label} to {b.destination.label}
                  </td>
                  <td className="px-2.5 py-4">{b.vehicleCategory}</td>
                  <td className="px-2.5 py-4">
                    {formatDistance(b.distanceKm, company?.distanceUnit)}
                  </td>
                  <td className="px-2.5 py-4 font-serif-editorial text-lg">
                    {formatCurrency(b.estimatedFare, company?.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "complaints" && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--ink)] text-left text-[11px] uppercase tracking-[1px] text-[var(--muted)]">
                <th className="px-2.5 py-3">Type</th>
                <th className="px-2.5 py-3">Issue</th>
                <th className="px-2.5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {myComplaints.map((c) => (
                <tr key={c.id}>
                  <td className="px-2.5 py-4 text-xs font-semibold">{c.category}</td>
                  <td className="px-2.5 py-4">{c.subject}</td>
                  <td className="px-2.5 py-4">
                    <span className="inline-block rounded-[5px] border-[1.5px] border-[var(--ink)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[1px]">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
              {mySos.map((s) => (
                <tr key={s.id}>
                  <td className="px-2.5 py-4 text-xs font-bold text-[#b42318]">SOS</td>
                  <td className="px-2.5 py-4">{s.location.address}</td>
                  <td className="px-2.5 py-4">
                    <span className="inline-block rounded-[5px] border-[1.5px] border-[#b42318] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[1px] text-[#b42318]">
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "contact" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updatePassenger(passenger.id, { phone, emergencyContact });
            toast({ title: "Profile details saved", intent: "success" });
          }}
          className="max-w-lg space-y-4 rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-6"
        >
          <div className="space-y-1.5">
            <Label htmlFor="pp-phone">Mobile Number</Label>
            <Input id="pp-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pp-emg">Emergency Contact</Label>
            <Input
              id="pp-emg"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
            />
          </div>
          <Button type="submit">
            <Save className="h-4 w-4" />
            Save Preferences
          </Button>
        </form>
      )}

      <ConfirmDialog
        open={sosOpen}
        onOpenChange={setSosOpen}
        title="Trigger Emergency SOS?"
        description="Alerts your operator and emergency contacts in demo mode."
        confirmLabel="Send SOS"
        destructive={true}
        onConfirm={() => {
          triggerSos({
            tenantSlug,
            bookingCode: myTrips[0]?.code ?? null,
            triggeredByName: passenger.fullName,
            triggeredByRole: "passenger",
            lat: 11.0183,
            lng: 76.9688,
            address: "Gandhipuram, Coimbatore, Tamil Nadu",
          });
          toast({ title: "SOS sent to your operator and emergency contacts", intent: "error" });
        }}
      />
    </div>
  );
}
