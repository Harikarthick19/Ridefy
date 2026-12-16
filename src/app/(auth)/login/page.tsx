"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageSquare, PhoneCall } from "lucide-react";
import { authService } from "@/features/auth/service";
import { loginRequestSchema, type LoginRequestInput } from "@/features/auth/schemas";
import type { OtpChannel } from "@/features/auth/types";
import { isMockAdapter } from "@/lib/env";
import { getDefaultRouteForRole, useSessionStore } from "@/stores/session-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/shared/toast";
import type { UserRole } from "@/types/domain";
import { cn } from "@/lib/utils";

const DEMO_ROLE_PRESETS: Array<{ role: UserRole; label: string; subtitle: string }> = [
  { role: "passenger", label: "Passenger", subtitle: "Book & track rides" },
  { role: "driver", label: "Driver", subtitle: "Accept & complete trips" },
  { role: "dispatcher", label: "Dispatcher", subtitle: "Assign drivers" },
  { role: "company_admin", label: "Company Admin", subtitle: "Fleet & pricing" },
  { role: "super_admin", label: "Super Admin", subtitle: "All organizations" },
];

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const setPendingChallenge = useSessionStore((s) => s.setPendingChallenge);
  const setSession = useSessionStore((s) => s.setSession);
  const [submitting, setSubmitting] = React.useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = React.useState<UserRole | null>(null);
  const demoMode = isMockAdapter();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<LoginRequestInput>({
    resolver: zodResolver(loginRequestSchema),
    defaultValues: {
      identifier: "",
      channel: "sms",
    },
  });

  const selectedChannel = useWatch({ control, name: "channel" });

  const onSubmit = async (values: LoginRequestInput) => {
    setSubmitting(true);
    try {
      const challenge = await authService.requestOtp(values.identifier, values.channel);
      setPendingChallenge(challenge);
      toast({
        title: `Demo OTP ready (${challenge.maskedTarget})`,
        description: "Simulated OTP: 123456",
        intent: "info",
      });
      router.push("/verify-otp");
    } catch (err) {
      toast({
        title: "Unable to request code",
        description: err instanceof Error ? err.message : "Check your email or mobile number.",
        intent: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setDemoLoadingRole(role);
    try {
      const session = await authService.loginWithDemoPreset(role);
      setSession(session);
      toast({
        title: `Entered ${role === "passenger" ? "Rider" : role.replace("_", " ")} workspace`,
        intent: "success",
      });
      if (role === "passenger") {
        router.push("/passenger/book");
        return;
      }
      if (role === "company_admin" && session.user.memberships.length > 1) {
        router.push("/select-company");
        return;
      }
      router.push(getDefaultRouteForRole(session.activeRole, session.activeTenantSlug));
    } catch (err) {
      toast({
        title: "Demo login failed",
        description: err instanceof Error ? err.message : "Unable to start demo session.",
        intent: "error",
      });
    } finally {
      setDemoLoadingRole(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-8 shadow-[0_18px_60px_rgba(19,33,28,0.14)]">
        <h1 className="font-serif-editorial text-[30px] font-medium leading-tight tracking-[-0.02em] text-[var(--ink)]">
          What is your number?
        </h1>
        <p className="mt-1.5 text-[13px] text-[var(--muted)]">
          Enter your corporate email or mobile number. Demo mode simulates a 6-digit verification code (123456).
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
          <div className="space-y-1.5">
            <Input
              id="identifier"
              type="text"
              autoComplete="username"
              placeholder="+1 408 555 0142 or name@company.com"
              aria-invalid={Boolean(errors.identifier)}
              {...register("identifier")}
            />
            {errors.identifier && (
              <p className="text-xs font-medium text-[#b42318]">{errors.identifier.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: "sms", label: "SMS Code", icon: MessageSquare },
                { id: "voice", label: "Voice Call", icon: PhoneCall },
              ] as Array<{ id: OtpChannel; label: string; icon: typeof MessageSquare }>
            ).map((ch) => {
              const Icon = ch.icon;
              const active = selectedChannel === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setValue("channel", ch.id, { shouldValidate: true })}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-full border py-2.5 text-xs font-semibold transition-colors cursor-pointer",
                    active
                      ? "border-[var(--acc)] bg-[var(--acc)] text-[var(--on)]"
                      : "border-[var(--line)] bg-[var(--paper)] text-[var(--muted)] hover:text-[var(--ink)]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {ch.label}
                </button>
              );
            })}
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={submitting}>
            {submitting ? "Preparing code..." : "Continue"}
          </Button>
        </form>
      </div>

      {demoMode && (
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-[0_8px_28px_rgba(19,33,28,0.08)]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[var(--muted)]">
              Instant Demo Roles
            </p>
            <span className="rounded-[5px] border border-[var(--ink)]/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
              Demo Only
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {DEMO_ROLE_PRESETS.map((preset) => (
              <button
                key={preset.role}
                type="button"
                disabled={demoLoadingRole !== null}
                onClick={() => handleDemoLogin(preset.role)}
                className="flex flex-col items-start rounded-[14px] bg-[var(--paper)] px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--soft)] disabled:opacity-50 cursor-pointer"
              >
                <span className="text-xs font-bold text-[var(--ink)]">
                  {demoLoadingRole === preset.role ? "Opening..." : preset.label}
                </span>
                <span className="text-[11px] text-[var(--muted)]">{preset.subtitle}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
