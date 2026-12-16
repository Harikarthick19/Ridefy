export type UserRole =
  | "super_admin"
  | "company_admin"
  | "dispatcher"
  | "driver"
  | "passenger";

export type TenantStatus = "active" | "onboarding" | "suspended";
export type PlanTier = "starter" | "enterprise" | "custom";
export type DistanceUnit = "km" | "mi";

export interface TenantSummary {
  id: string;
  slug: string;
  name: string;
  industry: string;
  logoUrl: string;
  accentColor: string;
  currency: string;
  distanceUnit: DistanceUnit;
  timezone: string;
  planTier: PlanTier;
  status: TenantStatus;
}

export interface TenantMembership {
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  industry: string;
  logoUrl: string;
  accentColor: string;
  role: Exclude<UserRole, "super_admin">;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl: string;
  memberships: TenantMembership[];
}

export interface AuthSession {
  user: AuthUser;
  activeTenantSlug: string | null;
  activeRole: UserRole;
  isDemoSession: boolean;
  authenticatedAt: string;
}

export type NotificationCategory = "booking" | "sos" | "system" | "driver";

export interface NotificationItem {
  id: string;
  tenantSlug: string | null;
  category: NotificationCategory;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  href: string;
}
