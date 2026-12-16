"use client";

import dynamic from "next/dynamic";
import type { FleetMapProps } from "@/components/maps/leaflet-map-canvas";
import { Skeleton } from "@/components/shared/loading-skeleton";

const DynamicLeafletMapCanvas = dynamic(
  () => import("@/components/maps/leaflet-map-canvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[420px] h-full w-full flex-col items-center justify-center gap-2 rounded-[20px] border border-[var(--line)] bg-[#e9e5da]">
        <Skeleton className="h-8 w-44 bg-[#d9d4c6]" />
        <p className="text-xs text-[#68726c]">Loading Tamil Nadu map...</p>
      </div>
    ),
  }
);

export function FleetMap(props: FleetMapProps) {
  return <DynamicLeafletMapCanvas {...props} />;
}
