"use client";

import * as React from "react";
import Image from "next/image";
import { FileCheck2, Save } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast";

export default function DriverProfilePage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const drivers = useDemoStore((s) => s.drivers);
  const vehicles = useDemoStore((s) => s.vehicles);
  const updateDriver = useDemoStore((s) => s.updateDriver);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const driver =
    drivers.find((d) => d.email === session?.user.email) ??
    drivers.find((d) => d.tenantSlug === tenantSlug) ??
    drivers[0];
  const vehicle = driver?.assignedVehicleId
    ? vehicles.find((v) => v.id === driver.assignedVehicleId)
    : null;

  const [phone, setPhone] = React.useState(driver?.phone ?? "");

  if (!driver) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateDriver(driver.id, { phone });
    toast({ title: "Driver profile updated", intent: "success" });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-5">
        <CardHeader className="items-center text-center">
          <Image
            src={driver.avatarUrl}
            alt={driver.fullName}
            width={72}
            height={72}
            className="h-18 w-18 rounded-full border border-[var(--line)] bg-white"
          />
          <CardTitle className="mt-2 text-lg">{driver.fullName}</CardTitle>
          <CardDescription>{driver.email}</CardDescription>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge label={driver.verificationStatus} intent="success" />
            <StatusBadge label={`★ ${driver.rating}`} intent="info" showDot={false} />
          </div>
        </CardHeader>
        <CardContent className="space-y-3 border-t border-[var(--line)] pt-5">
          {vehicle && (
            <div className="flex items-center gap-3 rounded-[12px] border border-[var(--line)] p-3">
              <Image
                src={vehicle.photoUrl}
                alt={vehicle.makeModel}
                width={72}
                height={40}
                className="h-10 w-18 rounded-[8px] object-contain"
              />
              <div>
                <p className="text-xs font-semibold text-[var(--ink)]">{vehicle.makeModel}</p>
                <p className="font-mono text-[11px] text-[var(--muted)]">{vehicle.registrationPlate}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-6 lg:col-span-7">
        <Card>
          <CardHeader>
            <CardTitle>Contact &amp; License</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="drv-phone">Phone</Label>
                  <Input id="drv-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>License Number</Label>
                  <Input value={driver.licenseNumber} disabled />
                </div>
              </div>
              <Button type="submit">
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-[var(--acc)]" />
              Compliance Documents
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-[var(--line)]">
            {driver.documents.map((doc) => (
              <div key={doc.name} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <p className="font-medium text-[var(--ink)]">{doc.name}</p>
                  <p className="text-[var(--muted)]">Expires {doc.expiry}</p>
                </div>
                <StatusBadge
                  label={doc.status}
                  intent={doc.status === "verified" ? "success" : "warning"}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
