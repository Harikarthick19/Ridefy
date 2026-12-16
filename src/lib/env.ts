export type DataAdapterMode = "mock" | "api";
export type MapProviderMode = "mock" | "mapbox" | "google";

export const env = {
  dataAdapter: (process.env.NEXT_PUBLIC_DATA_ADAPTER === "api" ? "api" : "mock") as DataAdapterMode,
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "",
  wsUrl: process.env.NEXT_PUBLIC_WS_URL ?? "",
  mapProvider: (process.env.NEXT_PUBLIC_MAP_PROVIDER ?? "google") as MapProviderMode,
  mapPublicToken: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? process.env.NEXT_PUBLIC_MAP_PUBLIC_TOKEN ?? "",
} as const;

export function isMockAdapter(): boolean {
  return env.dataAdapter === "mock";
}
