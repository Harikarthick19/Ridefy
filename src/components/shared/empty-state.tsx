import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  secondaryNote?: string;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  secondaryNote,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[20px] border border-[var(--line)] bg-[var(--card)] px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--soft)] text-[var(--ink)]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--muted)] leading-relaxed">{description}</p>
      {secondaryNote && (
        <p className="mt-2 rounded-full bg-[var(--soft)] px-3 py-1 text-xs font-medium text-[var(--muted)]">
          {secondaryNote}
        </p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
