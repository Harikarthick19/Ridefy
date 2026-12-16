import type { DistanceUnit, PlanTier, TenantStatus } from "@/types/domain";

export type VehicleCategory =
  | "Ridefy Go"
  | "Ridefy Sedan"
  | "Ridefy XL"
  | "Ridefy Auto"
  | "Ridefy Moto";

export interface VehicleCategoryRate {
  category: VehicleCategory;
  label: string;
  description: string;
  capacity: number;
  baseFare: number;
  perKmRate: number;
  etaMinutesBase: number;
  photoUrl: string;
}

export interface CompanyRecord {
  id: string;
  slug: string;
  name: string;
  industry: string;
  website: string;
  contactEmail: string;
  contactPhone: string;
  logoUrl: string;
  accentColor: string;
  currency: string;
  distanceUnit: DistanceUnit;
  timezone: string;
  planTier: PlanTier;
  status: TenantStatus;
  monthlyBudget: number;
  departments: string[];
  bookingRules: {
    allowInstantBooking: boolean;
    allowScheduledBooking: boolean;
    autoAssignNearestDriver: boolean;
    requirePickupOtp: boolean;
    requireDropOtp: boolean;
  };
  commsConfig: {
    smsProviderLabel: string;
    voiceOtpFallback: boolean;
    automatedArrivalAlerts: boolean;
  };
}

export interface GeoLocation {
  lat: number;
  lng: number;
  heading?: number;
  address?: string;
  updatedAt: string;
}

export interface LocationPreset {
  id: string;
  tenantSlug: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
}

export interface DriverRecord {
  id: string;
  tenantSlug: string;
  fullName: string;
  phone: string;
  email: string;
  avatarUrl: string;
  licenseNumber: string;
  licenseExpiry: string;
  verificationStatus: "verified" | "pending" | "expired";
  availability: "available" | "on_trip" | "offline";
  activeStatus: "active" | "inactive";
  assignedVehicleId: string | null;
  rating: number;
  totalTrips: number;
  earningsMonth: number;
  currentLocation: GeoLocation;
  documents: Array<{
    name: string;
    status: "verified" | "expiring" | "pending";
    expiry: string;
  }>;
}

export interface PassengerRecord {
  id: string;
  tenantSlug: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl: string;
  passengerType: "employee" | "client";
  department: string;
  status: "active" | "inactive";
  totalTrips: number;
  totalKm: number;
  totalSpend: number;
  rewardCoins: number;
  emergencyContact: string;
}

export interface VehicleRecord {
  id: string;
  tenantSlug: string;
  registrationPlate: string;
  makeModel: string;
  year: number;
  category: VehicleCategory;
  color: string;
  capacity: number;
  photoUrl: string;
  assignedDriverId: string | null;
  availability: "available" | "in_use" | "maintenance";
  maintenanceStatus: "ok" | "due_soon" | "in_service";
  odometerKm: number;
}

export type BookingStatus =
  | "requested"
  | "searching"
  | "assigned"
  | "arrived"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface BookingTimelineEvent {
  id: string;
  label: string;
  timestamp: string;
}

export interface BookingRecord {
  id: string;
  code: string;
  tenantSlug: string;
  passengerId: string;
  driverId: string | null;
  vehicleId: string | null;
  vehicleCategory: VehicleCategory;
  bookingType: "instant" | "scheduled";
  scheduledAt: string | null;
  pickup: LocationPreset;
  destination: LocationPreset;
  distanceKm: number;
  etaMinutes: number;
  estimatedFare: number;
  coinsAwarded?: number;
  status: BookingStatus;
  pickupOtp: string;
  dropOtp: string;
  createdAt: string;
  completedAt: string | null;
  cancellationReason?: string;
  routeCoordinates: Array<[number, number]>;
  routeProgressIndex: number;
  approachCoordinates?: Array<[number, number]>;
  approachProgressIndex?: number;
  offeredDriverId?: string | null;
  offerExpiresAt?: number | null;
  rejectedDriverIds?: string[];
  timeline: BookingTimelineEvent[];
}

export interface ComplaintRecord {
  id: string;
  tenantSlug: string;
  bookingCode: string;
  reporterName: string;
  reporterRole: "passenger" | "driver";
  category: "Delay" | "Route" | "Vehicle Condition" | "Billing" | "Driver Conduct";
  priority: "low" | "medium" | "high";
  subject: string;
  description: string;
  assignedTo: string;
  status: "open" | "investigating" | "resolved";
  createdAt: string;
  resolutionNote?: string;
}

export interface SosIncidentRecord {
  id: string;
  tenantSlug: string;
  bookingCode: string | null;
  triggeredByName: string;
  triggeredByRole: "passenger" | "driver";
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  severity: "critical" | "high";
  status: "active" | "acknowledged" | "resolved";
  acknowledgedBy: string | null;
  createdAt: string;
  resolvedAt: string | null;
  notes: string[];
}

export interface AuditLogRecord {
  id: string;
  actor: string;
  action: string;
  target: string;
  tenantSlug: string | null;
  timestamp: string;
}

export interface SupportTicketRecord {
  id: string;
  tenantSlug: string;
  tenantName: string;
  subject: string;
  priority: "low" | "medium" | "high";
  status: "open" | "in_progress" | "resolved";
  updatedAt: string;
}
