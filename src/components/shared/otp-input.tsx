"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface OTPInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
  ariaLabel?: string;
}

export function OTPInput({
  length = 6,
  value,
  onChange,
  disabled = false,
  hasError = false,
  autoFocus = true,
  ariaLabel = "One-time verification code",
}: OTPInputProps) {
  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  const focusIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(length - 1, idx));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  };

  const handleChange = (idx: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = digits.map((d, i) => (i === idx ? "" : d)).join("");
      onChange(next);
      return;
    }

    if (cleaned.length > 1) {
      const merged = cleaned.slice(0, length);
      onChange(merged);
      focusIndex(Math.min(merged.length, length - 1));
      return;
    }

    const nextDigits = [...digits];
    nextDigits[idx] = cleaned;
    onChange(nextDigits.join(""));
    if (idx < length - 1) {
      focusIndex(idx + 1);
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (digits[idx]) {
        const next = [...digits];
        next[idx] = "";
        onChange(next.join(""));
      } else if (idx > 0) {
        focusIndex(idx - 1);
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      focusIndex(idx - 1);
      e.preventDefault();
    } else if (e.key === "ArrowRight" && idx < length - 1) {
      focusIndex(idx + 1);
      e.preventDefault();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (pasted) {
      e.preventDefault();
      onChange(pasted);
      focusIndex(Math.min(pasted.length, length - 1));
    }
  };

  return (
    <div className="flex items-center justify-between gap-2" role="group" aria-label={ariaLabel}>
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputRefs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          disabled={disabled}
          autoFocus={autoFocus && idx === 0}
          aria-label={`Digit ${idx + 1} of ${length}`}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          className={cn(
            "h-14 flex-1 min-w-[42px] rounded-[12px] bg-[var(--paper)] text-center font-serif-editorial text-2xl font-medium text-[var(--ink)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2",
            hasError
              ? "ring-2 ring-[#b42318]"
              : "focus-visible:ring-[var(--ink)]",
            disabled && "cursor-not-allowed opacity-55"
          )}
        />
      ))}
    </div>
  );
}
