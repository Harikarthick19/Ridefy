"use client";

import * as React from "react";
import { useDemoStore } from "@/features/demo/demo-store";

/**
 * Global client-side ticker that advances simulated driver coordinates along
 * active booking routes and checks 25-second ride offer timeouts.
 */
export function DemoGpsTicker() {
  const running = useDemoStore((s) => s.gpsSimulationRunning);
  const tickGpsSimulation = useDemoStore((s) => s.tickGpsSimulation);
  const checkExpiredOffers = useDemoStore((s) => s.checkExpiredOffers);

  React.useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      tickGpsSimulation();
    }, 1800);
    return () => clearInterval(interval);
  }, [running, tickGpsSimulation]);

  React.useEffect(() => {
    const offerInterval = setInterval(() => {
      checkExpiredOffers();
    }, 500);
    return () => clearInterval(offerInterval);
  }, [checkExpiredOffers]);

  return null;
}
