import type { AuthSession, AuthUser, TenantSummary, UserRole } from "@/types/domain";

export type OtpChannel = "sms" | "voice";

export interface OtpChallengeResponse {
  challengeId: string;
  maskedTarget: string;
  channel: OtpChannel;
  expiresInSeconds: number;
  resendAvailableInSeconds: number;
  isDemoMode: boolean;
  demoHint?: string;
}

export interface VerifyOtpResponse {
  session: AuthSession;
  requiresTenantSelection: boolean;
}

export interface IAuthService {
  requestOtp(identifier: string, channel: OtpChannel): Promise<OtpChallengeResponse>;
  resendOtp(challengeId: string, channel: OtpChannel): Promise<OtpChallengeResponse>;
  verifyOtp(challengeId: string, otp: string): Promise<VerifyOtpResponse>;
  listAvailableTenants(): Promise<TenantSummary[]>;
  selectWorkspace(user: AuthUser, tenantSlug: string): Promise<AuthSession>;
  loginWithDemoPreset(role: UserRole, tenantSlug?: string): Promise<AuthSession>;
  logout(): Promise<void>;
}
