import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  delta?: string;
  deltaIntent?: "positive" | "negative" | "neutral";
  icon?: LucideIcon;
  accent?: "blue" | "green" | "amber" | "red" | "slate";
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  delta,
  deltaIntent = "neutral",
  icon: Icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("p-5 transition-shadow duration-150 hover:shadow-[0_10px_28px_rgba(19,33,28,0.08)]", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[var(--muted)]">{title}</p>
          <p className="mt-1 font-serif-editorial text-[34px] font-normal tracking-[-0.03em] text-[var(--ink)] tabular-nums leading-none">
            {value}
          </p>
        </div>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--soft)] text-[var(--ink)]">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      {(subtitle || delta) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {delta && (
            <span
              className={cn(
                "font-semibold tabular-nums",
                deltaIntent === "positive" && "text-[var(--acc)]",
                deltaIntent === "negative" && "text-[#b42318]",
                deltaIntent === "neutral" && "text-[var(--muted)]"
              )}
            >
              {delta}
            </span>
          )}
          {subtitle && <span className="truncate text-[var(--muted)]">{subtitle}</span>}
        </div>
      )}
    </Card>
  );
}
