"use client";

import * as React from "react";
import { PhoneCall, Siren } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { useSessionStore } from "@/stores/session-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast";

export default function DriverSupportPage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const drivers = useDemoStore((s) => s.drivers);
  const triggerSos = useDemoStore((s) => s.triggerSos);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const driver =
    drivers.find((d) => d.email === session?.user.email) ??
    drivers.find((d) => d.tenantSlug === tenantSlug) ??
    drivers[0];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Driver Dispatch Support &amp; Safety</CardTitle>
          <CardDescription>
            Reach live corporate dispatchers or send a demo emergency alert.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: "Simulated Dispatch Call",
                description: "Connected to Marcus Sterling (Dispatch Desk) in demo mode.",
                intent: "info",
              })
            }
          >
            <PhoneCall className="h-4 w-4" />
            Call Dispatch Desk
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              if (!driver) return;
              triggerSos({
                tenantSlug,
                bookingCode: null,
                triggeredByName: driver.fullName,
                triggeredByRole: "driver",
                lat: driver.currentLocation.lat,
                lng: driver.currentLocation.lng,
                address: driver.currentLocation.address ?? "Fleet Corridor",
              });
              toast({
                title: "Driver SOS Sent (Demo)",
                description: "Alert dispatched to Dispatcher & Company Admin.",
                intent: "error",
              });
            }}
          >
            <Siren className="h-4 w-4" />
            Trigger Driver SOS
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
