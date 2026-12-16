import { apiRequest } from "@/lib/api/client";
import { isMockAdapter } from "@/lib/env";
import { MOCK_TENANTS, MOCK_USERS } from "@/features/auth/mock-fixtures";
import type {
  IAuthService,
  OtpChallengeResponse,
  OtpChannel,
  VerifyOtpResponse,
} from "@/features/auth/types";
import type { AuthSession, AuthUser, TenantSummary, UserRole } from "@/types/domain";

interface PendingMockChallenge {
  identifier: string;
  channel: OtpChannel;
  user: AuthUser;
}

const mockChallengeRegistry = new Map<string, PendingMockChallenge>();

function maskIdentifier(identifier: string): string {
  if (identifier.includes("@")) {
    const [local = "", domain = ""] = identifier.split("@");
    const visible = local.slice(0, 2);
    return `${visible}${"*".repeat(Math.max(local.length - 2, 2))}@${domain}`;
  }
  const digits = identifier.trim();
  return `${digits.slice(0, 3)}****${digits.slice(-3)}`;
}

function matchMockUser(identifier: string): AuthUser {
  const lower = identifier.toLowerCase();
  if (lower.includes("super") || lower.includes("sarbajira")) return MOCK_USERS.super_admin;
  if (lower.includes("dispatch")) return MOCK_USERS.dispatcher;
  if (lower.includes("driver")) return MOCK_USERS.driver;
  if (lower.includes("passenger") || lower.includes("priya")) return MOCK_USERS.passenger;
  return MOCK_USERS.company_admin;
}

class MockAuthService implements IAuthService {
  async requestOtp(identifier: string, channel: OtpChannel): Promise<OtpChallengeResponse> {
    await new Promise((r) => setTimeout(r, 250));
    const challengeId = `demo_chg_${Date.now()}`;
    const user = matchMockUser(identifier);
    mockChallengeRegistry.set(challengeId, { identifier, channel, user });

    return {
      challengeId,
      maskedTarget: maskIdentifier(identifier),
      channel,
      expiresInSeconds: 300,
      resendAvailableInSeconds: 30,
      isDemoMode: true,
      demoHint: "Demo mode (simulated OTP — no real SMS/voice sent): predefined demo OTP is 123456.",
    };
  }

  async resendOtp(challengeId: string, channel: OtpChannel): Promise<OtpChallengeResponse> {
    await new Promise((r) => setTimeout(r, 200));
    const existing = mockChallengeRegistry.get(challengeId);
    const identifier = existing?.identifier ?? "user@enterprise.example";
    if (existing) {
      mockChallengeRegistry.set(challengeId, { ...existing, channel });
    }
    return {
      challengeId,
      maskedTarget: maskIdentifier(identifier),
      channel,
      expiresInSeconds: 300,
      resendAvailableInSeconds: 30,
      isDemoMode: true,
      demoHint: `Simulated ${channel.toUpperCase()} OTP re-dispatched (demo only): enter 123456.`,
    };
  }

  async verifyOtp(challengeId: string, otp: string): Promise<VerifyOtpResponse> {
    await new Promise((r) => setTimeout(r, 250));
    if (otp !== "123456") {
      throw new Error("Invalid verification code. In demo mode, enter 123456.");
    }
    const challenge = mockChallengeRegistry.get(challengeId);
    const user = challenge?.user ?? MOCK_USERS.company_admin;
    const requiresTenantSelection =
      user.role !== "super_admin" && user.memberships.length > 1;

    const firstMembership = user.memberships[0];
    const activeTenantSlug =
      user.role === "super_admin"
        ? null
        : requiresTenantSelection
          ? null
          : (firstMembership?.tenantSlug ?? null);

    return {
      requiresTenantSelection,
      session: {
        user,
        activeTenantSlug,
        activeRole: user.role,
        isDemoSession: true,
        authenticatedAt: new Date().toISOString(),
      },
    };
  }

  async listAvailableTenants(): Promise<TenantSummary[]> {
    await new Promise((r) => setTimeout(r, 150));
    return MOCK_TENANTS;
  }

  async selectWorkspace(user: AuthUser, tenantSlug: string): Promise<AuthSession> {
    await new Promise((r) => setTimeout(r, 150));
    const membership = user.memberships.find((m) => m.tenantSlug === tenantSlug);
    if (!membership && user.role !== "super_admin") {
      throw new Error("You do not have access to the selected organization workspace.");
    }

    return {
      user,
      activeTenantSlug: tenantSlug,
      activeRole: user.role === "super_admin" ? "super_admin" : (membership?.role ?? user.role),
      isDemoSession: true,
      authenticatedAt: new Date().toISOString(),
    };
  }

  async loginWithDemoPreset(role: UserRole, tenantSlug?: string): Promise<AuthSession> {
    await new Promise((r) => setTimeout(r, 150));
    const user = MOCK_USERS[role];
    const resolvedSlug =
      role === "super_admin"
        ? null
        : (tenantSlug ?? user.memberships[0]?.tenantSlug ?? "ravi-cabs");

    return {
      user,
      activeTenantSlug: resolvedSlug,
      activeRole: role,
      isDemoSession: true,
      authenticatedAt: new Date().toISOString(),
    };
  }

  async logout(): Promise<void> {
    await new Promise((r) => setTimeout(r, 100));
  }
}

class ApiAuthService implements IAuthService {
  async requestOtp(identifier: string, channel: OtpChannel): Promise<OtpChallengeResponse> {
    return apiRequest<OtpChallengeResponse>("/auth/otp/request", {
      method: "POST",
      body: { identifier, channel },
    });
  }

  async resendOtp(challengeId: string, channel: OtpChannel): Promise<OtpChallengeResponse> {
    return apiRequest<OtpChallengeResponse>("/auth/otp/resend", {
      method: "POST",
      body: { challengeId, channel },
    });
  }

  async verifyOtp(challengeId: string, otp: string): Promise<VerifyOtpResponse> {
    return apiRequest<VerifyOtpResponse>("/auth/otp/verify", {
      method: "POST",
      body: { challengeId, otp },
    });
  }

  async listAvailableTenants(): Promise<TenantSummary[]> {
    return apiRequest<TenantSummary[]>("/auth/workspaces", { method: "GET" });
  }

  async selectWorkspace(_user: AuthUser, tenantSlug: string): Promise<AuthSession> {
    return apiRequest<AuthSession>("/auth/session/tenant", {
      method: "POST",
      body: { tenantSlug },
    });
  }

  async loginWithDemoPreset(): Promise<AuthSession> {
    throw new Error("Demo presets are disabled when NEXT_PUBLIC_DATA_ADAPTER=api.");
  }

  async logout(): Promise<void> {
    await apiRequest<void>("/auth/logout", { method: "POST" });
  }
}

export const authService: IAuthService = isMockAdapter()
  ? new MockAuthService()
  : new ApiAuthService();
