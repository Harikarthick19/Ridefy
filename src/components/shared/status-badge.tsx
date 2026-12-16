import * as React from "react";
import { cn } from "@/lib/utils";

export type StatusIntent = "neutral" | "info" | "success" | "warning" | "danger";

const intentStyles: Record<StatusIntent, string> = {
  neutral: "border-[var(--line)] bg-[var(--soft)] text-[var(--ink)]",
  info: "border-[var(--ink)]/40 bg-[var(--paper)] text-[var(--ink)]",
  success: "border-[var(--acc)] bg-[var(--acc)]/10 text-[var(--acc)]",
  warning: "border-[#9a5b13]/45 bg-[#f4ead8] text-[#7c4608]",
  danger: "border-[#b42318]/45 bg-[#f7e1df] text-[#b42318]",
};

export interface StatusBadgeProps {
  label: string;
  intent?: StatusIntent;
  showDot?: boolean;
  className?: string;
}

export function StatusBadge({
  label,
  intent = "neutral",
  showDot = false,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[5px] border-[1.5px] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.8px] whitespace-nowrap",
        intentStyles[intent],
        className
      )}
    >
      {showDot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {label}
    </span>
  );
}
