"use client";

import * as React from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, Popup, SVGOverlay, TileLayer, useMap } from "react-leaflet";
import {
  ExternalLink,
  LocateFixed,
  Minus,
  Pause,
  Play,
  Plus,
  Radio,
  RotateCcw,
} from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import type { DriverRecord, LocationPreset } from "@/features/demo/types";
import { cn } from "@/lib/utils";

export interface FleetMapProps {
  pickup?: LocationPreset | null;
  destination?: LocationPreset | null;
  drivers?: DriverRecord[];
  assignedDriverId?: string | null;
  routeCoordinates?: Array<[number, number]>;
  approachCoordinates?: Array<[number, number]>;
  driverDistanceKm?: number | null;
  selectedDriverId?: string | null;
  onSelectDriver?: (driverId: string) => void;
  etaMinutes?: number | null;
  heightClassName?: string;
  showSimulatorControls?: boolean;
  fullBleed?: boolean;
  searching?: boolean;
  controlsPosition?: "top-left" | "bottom-left";
  emptyCaption?: string;
}

function createPinIcon(
  variant: "pickup" | "destination" | "driver" | "assigned-driver",
  label?: string
) {
  if (variant === "pickup") {
    const safeLabel = (label ?? "Gandhipuram").slice(0, 22);
    return L.divIcon({
      className: "cm-leaflet-icon",
      iconSize: [160, 44],
      iconAnchor: [80, 36],
      html: `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
        <div style="background:#faf8f3;border:1px solid rgba(19,33,28,0.18);border-radius:999px;padding:3px 11px;font-size:11.5px;font-weight:700;color:#13211c;box-shadow:0 4px 12px rgba(19,33,28,0.14);white-space:nowrap;">${safeLabel}</div>
        <div style="width:16px;height:16px;border-radius:9999px;background:#0f3d31;border:3px solid #faf8f3;box-shadow:0 0 0 6px rgba(15,61,49,0.2);"></div>
      </div>`,
    });
  }

  if (variant === "destination") {
    const safeLabel = (label ?? "Airport").slice(0, 22);
    return L.divIcon({
      className: "cm-leaflet-icon",
      iconSize: [160, 48],
      iconAnchor: [80, 42],
      html: `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
        <div style="background:#faf8f3;border:1px solid rgba(19,33,28,0.18);border-radius:999px;padding:3px 11px;font-size:11.5px;font-weight:700;color:#13211c;box-shadow:0 4px 12px rgba(19,33,28,0.14);white-space:nowrap;">${safeLabel}</div>
        <div style="width:18px;height:18px;border-radius:5px;background:#b42318;border:3px solid #faf8f3;box-shadow:0 3px 10px rgba(19,33,28,0.26);"></div>
      </div>`,
    });
  }

  const isAssigned = variant === "assigned-driver";
  const bg = isAssigned ? "#0f3d31" : "#13211c";
  const ring = isAssigned
    ? "0 0 0 6px rgba(15,61,49,0.24), 0 4px 14px rgba(19,33,28,0.3)"
    : "0 3px 8px rgba(19,33,28,0.24)";
  const shortTag = (label ? label.split(" ")[0] : "Cab") ?? "Cab";

  return L.divIcon({
    className: "cm-leaflet-icon",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9999px;background:${bg};border:2.5px solid #faf8f3;box-shadow:${ring};color:#f4f1ea;font-size:10px;font-weight:700;letter-spacing:-0.02em;">${shortTag.slice(0, 3).toUpperCase()}</div>`,
  });
}

function MapController({
  boundsPoints,
  recenterSignal,
}: {
  boundsPoints: Array<[number, number]>;
  recenterSignal: number;
}) {
  const map = useMap();
  const hasFitOnce = React.useRef(false);
  const boundsRef = React.useRef(boundsPoints);

  React.useEffect(() => {
    boundsRef.current = boundsPoints;
  }, [boundsPoints]);

  React.useEffect(() => {
    map.invalidateSize();
    const pts = boundsRef.current;
    if (pts.length >= 2) {
      const bounds = L.latLngBounds(pts);
      map.fitBounds(bounds, { padding: [70, 70], maxZoom: 13, animate: hasFitOnce.current });
      hasFitOnce.current = true;
    } else if (pts.length === 1 && pts[0]) {
      map.setView(pts[0], 13, { animate: hasFitOnce.current });
      hasFitOnce.current = true;
    }
  }, [map, recenterSignal, boundsPoints.length]);

  return null;
}

function MapToolbarOverlay({
  onRecenter,
  showSimulatorControls,
  etaMinutes,
  driverDistanceKm,
  fullBleed,
  googleMapsUrl,
}: {
  onRecenter: () => void;
  showSimulatorControls: boolean;
  etaMinutes?: number | null;
  driverDistanceKm?: number | null;
  fullBleed?: boolean;
  googleMapsUrl: string;
}) {
  const map = useMap();
  const running = useDemoStore((s) => s.gpsSimulationRunning);
  const setRunning = useDemoStore((s) => s.setGpsSimulationRunning);
  const resetActiveRoutes = useDemoStore((s) => s.resetActiveRoutes);

  return (
    <>
      <div
        className={cn(
          "pointer-events-auto absolute z-[400] flex flex-wrap items-center gap-2",
          fullBleed ? "left-4 top-20" : "left-3 top-3"
        )}
      >
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[#faf8f3]/95 px-3 py-1.5 text-xs font-semibold text-[#13211c] shadow-sm">
          <Radio
            className={cn(
              "h-3.5 w-3.5",
              running ? "text-[#0f3d31] animate-pulse" : "text-[#9a5b13]"
            )}
          />
          <span>Tamil Nadu · Live Route</span>
          {driverDistanceKm != null && (
            <span className="ml-1 rounded-full bg-[#0f3d31] px-2.5 py-0.5 font-mono text-[11px] text-[#f4f1ea]">
              {driverDistanceKm < 1
                ? `${Math.max(50, Math.round(driverDistanceKm * 1000))} m away`
                : `${driverDistanceKm.toFixed(1)} km away`}
            </span>
          )}
          {etaMinutes != null && etaMinutes > 0 && (
            <span className="ml-1 rounded-full bg-[#e4dfd3] px-2 py-0.5 font-mono text-[11px] text-[#13211c]">
              {etaMinutes} min
            </span>
          )}
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[#faf8f3]/95 px-3 py-1.5 text-[11px] font-semibold text-[#13211c] shadow-sm hover:bg-[#e4dfd3]"
        >
          Google Maps
          <ExternalLink className="h-3 w-3 text-[#0f3d31]" />
        </a>

        {showSimulatorControls && (
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[#faf8f3]/95 p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setRunning(!running)}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#13211c] hover:bg-[#e4dfd3] cursor-pointer"
            >
              {running ? (
                <>
                  <Pause className="h-3 w-3" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 text-[#0f3d31]" />
                  Start
                </>
              )}
            </button>
            <button
              type="button"
              onClick={resetActiveRoutes}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#68726c] hover:bg-[#e4dfd3] hover:text-[#13211c] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        )}
      </div>

      <div
        className={cn(
          "pointer-events-auto absolute right-4 z-[400] flex flex-col gap-1.5",
          fullBleed ? "top-36" : "bottom-4"
        )}
      >
        <div className="flex flex-col overflow-hidden rounded-full border border-[var(--line)] bg-[#faf8f3]/95 shadow-sm">
          <button
            type="button"
            onClick={() => map.zoomIn()}
            aria-label="Zoom in map"
            className="flex h-9 w-9 items-center justify-center border-b border-[var(--line)] text-[#13211c] hover:bg-[#e4dfd3] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => map.zoomOut()}
            aria-label="Zoom out map"
            className="flex h-9 w-9 items-center justify-center text-[#13211c] hover:bg-[#e4dfd3] cursor-pointer"
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={onRecenter}
          aria-label="Recenter map on active markers"
          title="Recenter map"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[#faf8f3]/95 text-[#0f3d31] shadow-sm hover:bg-[#e4dfd3] cursor-pointer"
        >
          <LocateFixed className="h-4 w-4" />
        </button>
      </div>
    </>
  );
}

const COIMBATORE_UNDERLAY_BOUNDS: [[number, number], [number, number]] = [
  [10.94, 76.89],
  [11.12, 77.12],
];

export default function LeafletMapCanvas({
  pickup,
  destination,
  drivers = [],
  assignedDriverId,
  routeCoordinates = [],
  approachCoordinates = [],
  driverDistanceKm = null,
  onSelectDriver,
  etaMinutes,
  heightClassName,
  showSimulatorControls = true,
  fullBleed = false,
}: FleetMapProps) {
  const [recenterSignal, setRecenterSignal] = React.useState(0);
  const [tilesFailed, setTilesFailed] = React.useState(false);

  const boundsPoints = React.useMemo(() => {
    const pts: Array<[number, number]> = [];
    if (pickup) pts.push([pickup.lat, pickup.lng]);
    if (destination) pts.push([destination.lat, destination.lng]);
    for (const d of drivers) {
      pts.push([d.currentLocation.lat, d.currentLocation.lng]);
    }
    return pts;
  }, [pickup, destination, drivers]);

  const initialCenter: [number, number] = React.useMemo(() => {
    if (pickup) return [pickup.lat, pickup.lng];
    if (drivers[0]) return [drivers[0].currentLocation.lat, drivers[0].currentLocation.lng];
    return [11.0183, 76.9688];
  }, [pickup, drivers]);

  const googleMapsUrl = React.useMemo(() => {
    if (pickup && destination) {
      return `https://www.google.com/maps/dir/?api=1&origin=${pickup.lat},${pickup.lng}&destination=${destination.lat},${destination.lng}`;
    }
    return "https://www.google.com/maps/@11.0183,76.9688,13z";
  }, [pickup, destination]);

  const explicitHeightStyle: React.CSSProperties = fullBleed
    ? { width: "100vw", height: "100vh", minHeight: "100vh" }
    : { width: "100%", height: heightClassName ? undefined : "420px", minHeight: "340px" };

  return (
    <div
      style={explicitHeightStyle}
      className={cn(
        "ridefy-map-tiles relative overflow-hidden bg-[#e9e5da]",
        !fullBleed && "rounded-[20px] border border-[var(--line)]",
        heightClassName
      )}
    >
      <MapContainer
        center={initialCenter}
        zoom={12}
        zoomControl={false}
        scrollWheelZoom={true}
        style={{ width: "100%", height: "100%" }}
        className="z-0"
      >
        {/* Warm Tamil Nadu Ridefy vector road fallback layer (always visible if tiles are offline/slow) */}
        <SVGOverlay attributes={{ viewBox: "0 0 1000 700" }} bounds={COIMBATORE_UNDERLAY_BOUNDS}>
          <rect width="1000" height="700" fill={tilesFailed ? "#e9e5da" : "transparent"} />
          {tilesFailed && (
            <g>
              <path
                d="M-50 470C180 430 420 510 680 450S960 400 1080 430"
                stroke="#cfd9d6"
                strokeWidth="44"
                fill="none"
              />
              <ellipse cx="380" cy="410" rx="95" ry="48" fill="#d4dcc6" />
              <ellipse cx="520" cy="360" rx="80" ry="44" fill="#d4dcc6" />
              <path
                d="M0 360C280 340 620 290 1000 260"
                stroke="#f7f4ec"
                strokeWidth="16"
                fill="none"
              />
              <path
                d="M340 0C360 220 350 460 360 700"
                stroke="#f7f4ec"
                strokeWidth="12"
                fill="none"
              />
              <text x="260" y="458" fill="#8b9088" fontSize="13" fontWeight="700" letterSpacing="2">
                NOYYAL RIVER · COIMBATORE
              </text>
              <text x="580" y="295" fill="#8b9088" fontSize="13" fontWeight="700" letterSpacing="2">
                AVINASHI ROAD · TAMIL NADU
              </text>
              <text x="330" y="415" fill="#8b9088" fontSize="12" fontWeight="700" letterSpacing="2">
                RACE COURSE PARK
              </text>
            </g>
          )}
        </SVGOverlay>

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{
            tileerror: () => setTilesFailed(true),
          }}
        />

        <MapController boundsPoints={boundsPoints} recenterSignal={recenterSignal} />
        <MapToolbarOverlay
          onRecenter={() => setRecenterSignal((n) => n + 1)}
          showSimulatorControls={showSimulatorControls}
          etaMinutes={etaMinutes}
          driverDistanceKm={driverDistanceKm}
          fullBleed={fullBleed}
          googleMapsUrl={googleMapsUrl}
        />

        {approachCoordinates.length >= 2 && (
          <Polyline
            positions={approachCoordinates}
            pathOptions={{
              color: "#13211c",
              weight: 4,
              opacity: 0.85,
              dashArray: "7 8",
            }}
          />
        )}

        {routeCoordinates.length >= 2 && (
          <>
            <Polyline
              positions={routeCoordinates}
              pathOptions={{ color: "#faf8f3", weight: 10, opacity: 0.92 }}
            />
            <Polyline
              positions={routeCoordinates}
              pathOptions={{ color: "#0f3d31", weight: 5, opacity: 0.95 }}
            />
          </>
        )}

        {pickup && (
          <Marker position={[pickup.lat, pickup.lng]} icon={createPinIcon("pickup", pickup.label)}>
            <Popup>
              <div className="text-xs">
                <p className="font-semibold text-[#13211c]">Pickup: {pickup.label}</p>
                <p className="text-[#68726c]">{pickup.address}</p>
              </div>
            </Popup>
          </Marker>
        )}

        {destination && (
          <Marker
            position={[destination.lat, destination.lng]}
            icon={createPinIcon("destination", destination.label)}
          >
            <Popup>
              <div className="text-xs">
                <p className="font-semibold text-[#13211c]">Destination: {destination.label}</p>
                <p className="text-[#68726c]">{destination.address}</p>
              </div>
            </Popup>
          </Marker>
        )}

        {drivers.map((drv) => {
          const isAssigned = drv.id === assignedDriverId;
          return (
            <Marker
              key={drv.id}
              position={[drv.currentLocation.lat, drv.currentLocation.lng]}
              icon={createPinIcon(isAssigned ? "assigned-driver" : "driver", drv.fullName)}
              eventHandlers={{
                click: () => onSelectDriver?.(drv.id),
              }}
            >
              <Popup>
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-[#13211c]">{drv.fullName}</p>
                  <p className="text-[#68726c] capitalize">
                    {drv.availability.replace("_", " ")} · ★ {drv.rating}
                  </p>
                  {drv.currentLocation.address && (
                    <p className="text-[11px] text-[#68726c]">{drv.currentLocation.address}</p>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
