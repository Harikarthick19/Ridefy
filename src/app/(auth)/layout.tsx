import * as React from "react";
import { isMockAdapter } from "@/lib/env";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const demoMode = isMockAdapter();

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#ece8df] px-4 py-6 text-[#13211c]">
      <div className="mx-auto flex w-full max-w-[1060px] items-center justify-between">
        <div className="inline-flex items-baseline gap-2.5 rounded-full border border-[var(--line)] bg-[#faf8f3] px-5 py-2.5 shadow-[0_6px_24px_rgba(19,33,28,0.1)]">
          <span className="font-serif-editorial text-[24px] font-bold italic leading-none tracking-[-0.02em] text-[#13211c]">
            Ridefy
          </span>
          <span className="text-xs text-[#68726c]">by Sarbajira</span>
        </div>
        {demoMode && (
          <span className="rounded-full border border-[var(--line)] bg-[#faf8f3] px-3.5 py-1.5 text-xs font-semibold text-[#0f3d31]">
            Demo Mode
          </span>
        )}
      </div>

      <main className="mx-auto my-8 w-full max-w-[440px]">{children}</main>

      <p className="text-center text-xs text-[#68726c]">
        Corporate Mobility · Tamil Nadu, India (INR)
      </p>
    </div>
  );
}
