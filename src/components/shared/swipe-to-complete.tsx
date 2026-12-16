"use client";

import * as React from "react";
import { ArrowRight, CheckCircle2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export interface SwipeToCompleteProps {
  fareAmount: number;
  currency?: string;
  onComplete: () => void;
}

/**
 * Provides both an interactive slide-to-complete bar (touch & mouse range slider)
 * and a clear tap button for ending the ride and collecting payment without Drop OTP.
 */
export function SwipeToComplete({
  fareAmount,
  currency = "INR",
  onComplete,
}: SwipeToCompleteProps) {
  const [progress, setProgress] = React.useState(0);
  const completedRef = React.useRef(false);

  const handleSlideChange = (val: number) => {
    setProgress(val);
    if (val >= 94 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  };

  const handleSlideEnd = () => {
    if (progress < 94) {
      setProgress(0);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-[14px] bg-[var(--paper)] px-4 py-3 text-xs">
        <span className="flex items-center gap-2 font-semibold text-[var(--ink)]">
          <Wallet className="h-4 w-4 text-[#16a34a]" />
          Collect Cash / UPI / Corporate Bill
        </span>
        <span className="font-serif-editorial text-xl font-semibold text-[var(--ink)] tabular-nums">
          {formatCurrency(fareAmount, currency)}
        </span>
      </div>

      {/* Interactive Swipe Track */}
      <div className="relative h-14 w-full overflow-hidden rounded-full border border-[#16a34a]/40 bg-[#dcfce7]/60 select-none">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[#16a34a]/25 transition-all duration-75"
          style={{ width: `${Math.max(14, progress)}%` }}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-bold uppercase tracking-wider text-[#166534]">
          {progress > 70 ? "Release to Collect Payment" : `Slide to End Ride & Collect ${formatCurrency(fareAmount, currency)} →`}
        </div>
        <div
          className="pointer-events-none absolute top-1.5 bottom-1.5 flex w-11 items-center justify-center rounded-full bg-[#16a34a] text-white shadow-md transition-all duration-75"
          style={{ left: `calc(${Math.min(progress, 88)}% + 6px)` }}
        >
          <ArrowRight className="h-4 w-4" />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={progress}
          aria-label="Slide to end ride and collect payment"
          onChange={(e) => handleSlideChange(Number(e.target.value))}
          onMouseUp={handleSlideEnd}
          onTouchEnd={handleSlideEnd}
          className="absolute inset-0 h-full w-full cursor-grab opacity-0 active:cursor-grabbing"
        />
      </div>

      {/* Accessible Single-Click Button Fallback */}
      <Button
        type="button"
        size="lg"
        className="w-full bg-[#16a34a] text-white hover:bg-[#15803d]"
        onClick={() => {
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete();
          }
        }}
      >
        <CheckCircle2 className="h-4 w-4" />
        End Ride &amp; Collect {formatCurrency(fareAmount, currency)}
      </Button>
    </div>
  );
}
