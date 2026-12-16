"use client";

import * as React from "react";
import { Coins, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDistance } from "@/lib/utils";

export interface TripCompletedPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: "passenger" | "driver";
  bookingCode: string;
  routeLabel: string;
  distanceKm: number;
  fareAmount: number;
  currency?: string;
  coinsEarned?: number;
  totalCoins?: number;
  driverPayout?: number;
  actionLabel?: string;
  onAction?: () => void;
}

export function TripCompletedPopup({
  open,
  onOpenChange,
  role,
  bookingCode,
  routeLabel,
  distanceKm,
  fareAmount,
  currency = "INR",
  coinsEarned = 0,
  totalCoins = 0,
  driverPayout = 0,
  actionLabel = "Done",
  onAction,
}: TripCompletedPopupProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md text-center">
        <div className="mx-auto mt-2 flex flex-col items-center">
          {/* Animated Green Tick Circle */}
          <div className="ridefy-pop-in relative flex h-24 w-24 items-center justify-center rounded-full bg-[#dcfce7]">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#22c55e]/25" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#16a34a] text-white shadow-[0_10px_28px_rgba(22,163,74,0.35)]">
              <svg viewBox="0 0 36 36" className="h-9 w-9" fill="none">
                <path
                  d="M8 18.5L15 25.5L28 11.5"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="ridefy-check-path"
                />
              </svg>
            </div>
          </div>

          <DialogHeader className="mt-5 items-center text-center">
            <span className="rounded-full bg-[#dcfce7] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#15803d]">
              {bookingCode} · Completed
            </span>
            <DialogTitle className="mt-2 font-serif-editorial text-[32px] leading-tight text-[#13211c]">
              {role === "driver" ? "Trip Completed & Paid!" : "You Have Arrived!"}
            </DialogTitle>
            <DialogDescription className="text-sm text-[#68726c]">
              {routeLabel} · {formatDistance(distanceKm, "km")}
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Summary Box */}
        <div className="mt-2 space-y-3">
          <div className="flex items-center justify-between rounded-[16px] bg-[#ece8df] px-4 py-3.5 text-sm">
            <span className="font-medium text-[#68726c]">
              {role === "driver" ? "Payment Collected" : "Trip Fare"}
            </span>
            <span className="font-serif-editorial text-2xl font-semibold text-[#13211c] tabular-nums">
              {formatCurrency(fareAmount, currency)}
            </span>
          </div>

          {role === "passenger" && (
            <div className="flex items-center justify-between rounded-[16px] border border-[#f59e0b]/40 bg-[#fef3c7] px-4 py-3.5 text-left">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f59e0b] text-white">
                  <Coins className="h-5 w-5" />
                </div>
                <div>
                  <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#92400e]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Reward Coins Earned
                  </p>
                  <p className="text-xs text-[#78350f]">
                    New Balance: <strong>{totalCoins} Coins</strong>
                  </p>
                </div>
              </div>
              <span className="font-serif-editorial text-2xl font-bold text-[#b45309]">
                +{coinsEarned}
              </span>
            </div>
          )}

          {role === "driver" && (
            <div className="flex items-center justify-between rounded-[16px] border border-[#16a34a]/30 bg-[#dcfce7]/65 px-4 py-3.5 text-sm">
              <span className="font-medium text-[#166534]">Your Driver Earnings (78%)</span>
              <span className="font-serif-editorial text-2xl font-bold text-[#15803d] tabular-nums">
                +{formatCurrency(driverPayout, currency)}
              </span>
            </div>
          )}
        </div>

        <Button
          size="lg"
          className="mt-2 w-full bg-[#16a34a] text-white hover:bg-[#15803d]"
          onClick={() => {
            onOpenChange(false);
            onAction?.();
          }}
        >
          {actionLabel}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
