"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/features/auth/service";
import { verifyOtpSchema } from "@/features/auth/schemas";
import { getDefaultRouteForRole, useSessionStore } from "@/stores/session-store";
import { Button } from "@/components/ui/button";
import { OTPInput } from "@/components/shared/otp-input";
import { useToast } from "@/components/shared/toast";

export default function VerifyOtpPage() {
  const router = useRouter();
  const { toast } = useToast();
  const pendingChallenge = useSessionStore((s) => s.pendingChallenge);
  const setPendingChallenge = useSessionStore((s) => s.setPendingChallenge);
  const setSession = useSessionStore((s) => s.setSession);
  const hasHydrated = useSessionStore((s) => s.hasHydrated);

  const [otp, setOtp] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [verifying, setVerifying] = React.useState(false);
  const [resending, setResending] = React.useState(false);
  const [cooldown, setCooldown] = React.useState<number>(
    () => pendingChallenge?.resendAvailableInSeconds ?? 30
  );

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  if (hasHydrated && !pendingChallenge) {
    return (
      <div className="rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-8 shadow-[0_18px_60px_rgba(19,33,28,0.14)]">
        <h1 className="font-serif-editorial text-[28px] font-medium text-[var(--ink)]">
          Session expired
        </h1>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          Return to sign in to start a fresh verification request.
        </p>
        <Button asChild className="mt-5 w-full" size="lg">
          <Link href="/login">Back to Sign In</Link>
        </Button>
      </div>
    );
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingChallenge) return;

    const parsed = verifyOtpSchema.safeParse({
      challengeId: pendingChallenge.challengeId,
      otp,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter the 6-digit demo code");
      return;
    }

    setError(null);
    setVerifying(true);
    try {
      const result = await authService.verifyOtp(pendingChallenge.challengeId, parsed.data.otp);
      setSession(result.session);
      toast({
        title: `Welcome, ${result.session.user.fullName}`,
        intent: "success",
      });
      if (result.requiresTenantSelection) {
        router.push("/select-company");
      } else {
        router.push(
          result.session.activeRole === "passenger"
            ? "/passenger/book"
            : getDefaultRouteForRole(result.session.activeRole, result.session.activeTenantSlug)
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid verification code");
    } finally {
      setVerifying(false);
    }
  };

  const handleVoiceFallback = async () => {
    if (!pendingChallenge) return;
    setResending(true);
    try {
      const refreshed = await authService.resendOtp(pendingChallenge.challengeId, "voice");
      setPendingChallenge(refreshed);
      setCooldown(refreshed.resendAvailableInSeconds);
      toast({
        title: "Simulated Voice OTP ready",
        description: "Demo code remains 123456.",
        intent: "info",
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-8 shadow-[0_18px_60px_rgba(19,33,28,0.14)]">
      <h1 className="font-serif-editorial text-[30px] font-medium leading-tight tracking-[-0.02em] text-[var(--ink)]">
        Enter the code
      </h1>
      <p className="mt-1.5 text-[13px] text-[var(--muted)]">
        Simulated {pendingChallenge?.channel.toUpperCase() ?? "SMS"} code for{" "}
        <span className="font-medium text-[var(--ink)]">{pendingChallenge?.maskedTarget ?? "..."}</span>
      </p>

      <form onSubmit={handleVerify} className="mt-5 space-y-4">
        <OTPInput
          value={otp}
          onChange={(val) => {
            setOtp(val);
            if (error) setError(null);
          }}
          hasError={Boolean(error)}
          disabled={verifying}
        />

        {error && <p className="text-xs font-medium text-[#b42318]">{error}</p>}

        {pendingChallenge?.isDemoMode && (
          <div className="flex items-center justify-between rounded-[12px] bg-[var(--soft)] px-3.5 py-2.5 text-xs text-[var(--ink)]">
            <span>Demo OTP (simulated): 123456</span>
            <button
              type="button"
              onClick={() => {
                setOtp("123456");
                setError(null);
              }}
              className="font-bold underline cursor-pointer"
            >
              Fill 123456
            </button>
          </div>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={verifying || otp.length < 6}>
          {verifying ? "Confirming..." : "Confirm and continue"}
        </Button>

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          size="lg"
          disabled={cooldown > 0 || resending}
          onClick={handleVoiceFallback}
        >
          {cooldown > 0
            ? `Call me with the code (${cooldown}s)`
            : "Call me with the code (Demo)"}
        </Button>

        <div className="pt-1 text-center">
          <Link href="/login" className="text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]">
            Use a different number or email
          </Link>
        </div>
      </form>
    </div>
  );
}
