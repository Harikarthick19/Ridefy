import { z } from "zod";

export const loginRequestSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(5, "Enter a valid corporate email or mobile number")
    .refine(
      (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^\+?[1-9]\d{7,14}$/.test(val.replace(/[\s-]/g, "")),
      "Enter a valid corporate email or international mobile number"
    ),
  channel: z.enum(["sms", "voice"]),
});

export const verifyOtpSchema = z.object({
  challengeId: z.string().min(1, "Missing OTP challenge reference"),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code"),
});

export const selectCompanySchema = z.object({
  tenantSlug: z.string().min(1, "Select an organization workspace"),
});

export type LoginRequestInput = z.infer<typeof loginRequestSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type SelectCompanyInput = z.infer<typeof selectCompanySchema>;
