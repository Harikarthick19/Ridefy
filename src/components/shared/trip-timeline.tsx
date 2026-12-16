import { CheckCircle2, Circle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TripTimelineStep {
  id: string;
  label: string;
  timestamp?: string;
  state: "completed" | "active" | "upcoming";
}

export function TripTimeline({ steps }: { steps: TripTimelineStep[] }) {
  return (
    <ol className="space-y-3" aria-label="Trip lifecycle timeline">
      {steps.map((step, idx) => {
        const isLast = idx === steps.length - 1;
        return (
          <li key={step.id} className="relative flex items-start gap-3">
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-[9px] top-5 h-[calc(100%+4px)] w-[1.5px]",
                  step.state === "completed" ? "bg-[var(--acc)]" : "bg-[var(--line)]"
                )}
              />
            )}
            <span className="mt-0.5 shrink-0">
              {step.state === "completed" && (
                <CheckCircle2 className="h-[19px] w-[19px] text-[var(--acc)]" />
              )}
              {step.state === "active" && (
                <Clock className="h-[19px] w-[19px] text-[var(--acc)] animate-pulse" />
              )}
              {step.state === "upcoming" && (
                <Circle className="h-[19px] w-[19px] text-[var(--soft)]" />
              )}
            </span>
            <div className="flex min-w-0 flex-1 items-center justify-between gap-2 pb-1">
              <p
                className={cn(
                  "text-xs font-medium",
                  step.state === "upcoming" ? "text-[var(--muted)]" : "text-[var(--ink)]"
                )}
              >
                {step.label}
              </p>
              {step.timestamp && (
                <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
                  {step.timestamp}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
