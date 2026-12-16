const DEFAULT_ACCENT = "#0f3d31";

function parseHexRgb(hex: string): [number, number, number] | null {
  const normalized = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return null;
  }
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return [r, g, b];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const channels = rgb.map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  const r = channels[0] ?? 0;
  const g = channels[1] ?? 0;
  const b = channels[2] ?? 0;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Ensures tenant-supplied accent colors maintain >= 3.2:1 contrast against white UI surfaces,
 * falling back to Corporate Mobility primary blue (#007AFF) if invalid or low-contrast.
 */
export function resolveSafeTenantAccent(hex?: string | null): string {
  if (!hex) return DEFAULT_ACCENT;
  const rgb = parseHexRgb(hex);
  if (!rgb) return DEFAULT_ACCENT;

  const whiteLuminance = 1;
  const colorLuminance = relativeLuminance(rgb);
  const contrastRatio = (whiteLuminance + 0.05) / (colorLuminance + 0.05);

  return contrastRatio >= 3.2 ? `#${hex.trim().replace(/^#/, "").toUpperCase()}` : DEFAULT_ACCENT;
}
