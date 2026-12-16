import { describe, expect, it } from "vitest";
import { loginRequestSchema, verifyOtpSchema } from "@/features/auth/schemas";
import { resolveSafeTenantAccent } from "@/lib/utils/branding";
import { getNavigationForRole } from "@/config/navigation";

describe("Auth schemas & branding safeguards", () => {
  it("accepts valid corporate email or international phone", () => {
    expect(
      loginRequestSchema.safeParse({ identifier: "elena@apple.com", channel: "sms" }).success
    ).toBe(true);
    expect(
      loginRequestSchema.safeParse({ identifier: "+14085550142", channel: "voice" }).success
    ).toBe(true);
    expect(
      loginRequestSchema.safeParse({ identifier: "bad", channel: "sms" }).success
    ).toBe(false);
  });

  it("validates 6-digit OTP format", () => {
    expect(verifyOtpSchema.safeParse({ challengeId: "chg_1", otp: "123456" }).success).toBe(true);
    expect(verifyOtpSchema.safeParse({ challengeId: "chg_1", otp: "12ab56" }).success).toBe(false);
  });

  it("falls back to #0f3d31 for low-contrast tenant accent colors", () => {
    expect(resolveSafeTenantAccent("#FFFF00")).toBe("#0f3d31");
    expect(resolveSafeTenantAccent("invalid")).toBe("#0f3d31");
    expect(resolveSafeTenantAccent("#0F6CBD")).toBe("#0F6CBD");
  });

  it("provides isolated role-scoped navigation with unique paths", () => {
    const roles = ["super_admin", "company_admin", "dispatcher", "driver", "passenger"] as const;
    for (const role of roles) {
      const groups = getNavigationForRole(role, "ravi-cabs");
      const hrefs = groups.flatMap((g) => g.items.map((i) => i.href));
      expect(hrefs.length).toBeGreaterThan(0);
      expect(new Set(hrefs).size).toBe(hrefs.length);
    }
  });
});
