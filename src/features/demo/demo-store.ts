"use client";

import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BOOKINGS,
  INITIAL_COMPANIES,
  INITIAL_COMPLAINTS,
  INITIAL_DRIVERS,
  INITIAL_PASSENGERS,
  INITIAL_SOS_INCIDENTS,
  INITIAL_SUPPORT_TICKETS,
  VEHICLE_CATEGORY_RATES,
  buildRoutePolyline,
} from "@/features/demo/seed-data";
import type {
  AuditLogRecord,
  BookingRecord,
  CompanyRecord,
  ComplaintRecord,
  DriverRecord,
  LocationPreset,
  PassengerRecord,
  SosIncidentRecord,
  SupportTicketRecord,
  VehicleCategory,
  VehicleRecord,
} from "@/features/demo/types";
import { INITIAL_VEHICLES } from "@/features/demo/seed-data";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

function nowHhMm(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function computeHaversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return Number((2 * R * Math.asin(Math.sqrt(h))).toFixed(1));
}

export function estimateFareAndEta(distanceKm: number, category: VehicleCategory) {
  const rate =
    VEHICLE_CATEGORY_RATES.find((r) => r.category === category) ?? VEHICLE_CATEGORY_RATES[0]!;
  const fare = Number((rate.baseFare + Math.max(distanceKm, 1.5) * rate.perKmRate).toFixed(2));
  const tripMinutes = Math.max(4, Math.round(distanceKm * 2.1));
  return {
    estimatedFare: fare,
    arrivalEtaMinutes: rate.etaMinutesBase,
    tripDurationMinutes: tripMinutes,
  };
}

export interface CreateBookingPayload {
  tenantSlug: string;
  passengerId: string;
  pickup: LocationPreset;
  destination: LocationPreset;
  vehicleCategory: VehicleCategory;
  bookingType: "instant" | "scheduled";
  scheduledAt: string | null;
  autoAssignDemoDriver?: boolean;
}

export const OFFER_WINDOW_MS = 25_000;

interface DemoStoreState {
  companies: CompanyRecord[];
  drivers: DriverRecord[];
  passengers: PassengerRecord[];
  vehicles: VehicleRecord[];
  bookings: BookingRecord[];
  complaints: ComplaintRecord[];
  sosIncidents: SosIncidentRecord[];
  auditLogs: AuditLogRecord[];
  supportTickets: SupportTicketRecord[];
  gpsSimulationRunning: boolean;

  // GPS Simulator & 25s Offer Expiry
  setGpsSimulationRunning: (running: boolean) => void;
  tickGpsSimulation: () => void;
  checkExpiredOffers: () => void;
  resetActiveRoutes: () => void;

  // Booking & Trip Lifecycle (Passenger / Dispatcher / Driver)
  createBooking: (payload: CreateBookingPayload) => BookingRecord;
  acceptRideOffer: (bookingId: string, driverId: string) => void;
  declineOrExpireOffer: (
    bookingId: string,
    driverId: string,
    reason: "declined" | "timeout"
  ) => void;
  assignDriverToBooking: (bookingId: string, driverId: string, actorLabel?: string) => void;
  rejectBookingRequest: (bookingId: string, reason: string) => void;
  cancelBooking: (bookingId: string, reason: string) => void;
  markDriverArrived: (bookingId: string) => void;
  verifyPickupOtpAndStart: (bookingId: string, otp: string) => { ok: boolean; error?: string };
  completeTripAndCollectPayment: (bookingId: string) => {
    ok: boolean;
    coinsAwarded: number;
    fareCollected: number;
    error?: string;
  };

  // Driver Actions
  setDriverAvailability: (driverId: string, availability: DriverRecord["availability"]) => void;
  addDriver: (driver: Omit<DriverRecord, "id" | "totalTrips" | "earningsMonth">) => DriverRecord;
  updateDriver: (id: string, patch: Partial<DriverRecord>) => void;
  deleteDriver: (id: string) => void;

  // Passenger Actions
  addPassenger: (
    passenger: Omit<PassengerRecord, "id" | "totalTrips" | "totalKm" | "totalSpend" | "rewardCoins">
  ) => PassengerRecord;
  updatePassenger: (id: string, patch: Partial<PassengerRecord>) => void;
  deletePassenger: (id: string) => void;

  // Vehicle Actions
  addVehicle: (vehicle: Omit<VehicleRecord, "id">) => VehicleRecord;
  updateVehicle: (id: string, patch: Partial<VehicleRecord>) => void;
  deleteVehicle: (id: string) => void;

  // Company / Super Admin Actions
  addCompany: (company: Omit<CompanyRecord, "id">) => CompanyRecord;
  updateCompany: (slug: string, patch: Partial<CompanyRecord>) => void;

  // Complaints & SOS
  createComplaint: (
    complaint: Omit<ComplaintRecord, "id" | "createdAt" | "status" | "assignedTo">
  ) => ComplaintRecord;
  updateComplaintStatus: (
    id: string,
    status: ComplaintRecord["status"],
    resolutionNote?: string
  ) => void;
  triggerSos: (payload: {
    tenantSlug: string;
    bookingCode: string | null;
    triggeredByName: string;
    triggeredByRole: "passenger" | "driver";
    lat: number;
    lng: number;
    address: string;
  }) => SosIncidentRecord;
  acknowledgeSos: (id: string, actorName: string) => void;
  resolveSos: (id: string, resolutionNote: string) => void;
  updateSupportTicket: (id: string, status: SupportTicketRecord["status"]) => void;

  resetDemoState: () => void;
}

export const useDemoStore = create<DemoStoreState>()(
  persist(
    (set, get) => ({
      companies: INITIAL_COMPANIES,
      drivers: INITIAL_DRIVERS,
      passengers: INITIAL_PASSENGERS,
      vehicles: INITIAL_VEHICLES,
      bookings: INITIAL_BOOKINGS,
      complaints: INITIAL_COMPLAINTS,
      sosIncidents: INITIAL_SOS_INCIDENTS,
      auditLogs: INITIAL_AUDIT_LOGS,
      supportTickets: INITIAL_SUPPORT_TICKETS,
      gpsSimulationRunning: true,

      setGpsSimulationRunning: (running) => set({ gpsSimulationRunning: running }),

      tickGpsSimulation: () => {
        const state = get();
        if (!state.gpsSimulationRunning) return;

        let changed = false;
        const driverUpdates = new Map<string, { lat: number; lng: number }>();

        const nextBookings = state.bookings.map((booking) => {
          if (!booking.driverId) return booking;

          // Phase 1: Driver approaching passenger pickup location
          if (booking.status === "assigned") {
            const approach = booking.approachCoordinates ?? [];
            if (approach.length > 1) {
              const maxApp = approach.length - 1;
              const curApp = booking.approachProgressIndex ?? 0;
              if (curApp < maxApp) {
                changed = true;
                const nextApp = Math.min(maxApp, curApp + 1);
                const coord = approach[nextApp]!;
                driverUpdates.set(booking.driverId, { lat: coord[0], lng: coord[1] });
                const distKm = computeHaversineKm(
                  { lat: coord[0], lng: coord[1] },
                  booking.pickup
                );
                const arrived = nextApp >= maxApp || distKm <= 0.25;
                return {
                  ...booking,
                  approachProgressIndex: nextApp,
                  status: arrived ? ("arrived" as const) : ("assigned" as const),
                  etaMinutes: arrived ? 0 : Math.max(1, Math.round(distKm * 2.4)),
                };
              }
            }
          }

          // Phase 2: Trip in progress toward destination
          if (booking.status === "in_progress" && booking.routeCoordinates.length > 0) {
            const maxIdx = booking.routeCoordinates.length - 1;
            if (booking.routeProgressIndex < maxIdx) {
              changed = true;
              const nextIndex = Math.min(maxIdx, booking.routeProgressIndex + 1);
              const coord = booking.routeCoordinates[nextIndex]!;
              driverUpdates.set(booking.driverId, { lat: coord[0], lng: coord[1] });
              const remainingRatio = (maxIdx - nextIndex) / Math.max(1, maxIdx);
              const nextEta = Math.max(1, Math.round(remainingRatio * 14));
              return {
                ...booking,
                routeProgressIndex: nextIndex,
                etaMinutes: nextEta,
              };
            }
          }

          return booking;
        });

        if (!changed) return;

        const nextDrivers = state.drivers.map((drv) => {
          const coord = driverUpdates.get(drv.id);
          if (!coord) return drv;
          return {
            ...drv,
            currentLocation: {
              ...drv.currentLocation,
              lat: coord.lat,
              lng: coord.lng,
              updatedAt: new Date().toISOString(),
            },
          };
        });

        set({ bookings: nextBookings, drivers: nextDrivers });
      },

      resetActiveRoutes: () => {
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.status === "in_progress" || b.status === "assigned"
              ? { ...b, routeProgressIndex: 0, etaMinutes: 12 }
              : b
          ),
        }));
      },

      checkExpiredOffers: () => {
        const now = Date.now();
        const expired = get().bookings.filter(
          (b) =>
            b.status === "requested" &&
            Boolean(b.offeredDriverId) &&
            typeof b.offerExpiresAt === "number" &&
            now >= b.offerExpiresAt
        );
        for (const booking of expired) {
          if (booking.offeredDriverId) {
            get().declineOrExpireOffer(booking.id, booking.offeredDriverId, "timeout");
          }
        }
      },

      createBooking: (payload) => {
        const state = get();
        const distanceKm = Math.max(1.8, computeHaversineKm(payload.pickup, payload.destination));
        const { estimatedFare, arrivalEtaMinutes } = estimateFareAndEta(
          distanceKm,
          payload.vehicleCategory
        );
        const routeCoordinates = buildRoutePolyline(
          [payload.pickup.lat, payload.pickup.lng],
          [payload.destination.lat, payload.destination.lng],
          12
        );

        const firstEligibleDriver =
          state.drivers.find(
            (d) =>
              d.tenantSlug === payload.tenantSlug &&
              d.activeStatus === "active" &&
              d.availability === "available"
          ) ??
          state.drivers.find(
            (d) => d.tenantSlug === payload.tenantSlug && d.activeStatus === "active"
          );

        let matchedDriver: DriverRecord | undefined;
        let matchedVehicle: VehicleRecord | undefined;

        if (payload.autoAssignDemoDriver && firstEligibleDriver) {
          matchedDriver = firstEligibleDriver;
          matchedVehicle =
            state.vehicles.find((v) => v.id === matchedDriver?.assignedVehicleId) ??
            state.vehicles.find(
              (v) => v.tenantSlug === payload.tenantSlug && v.availability === "available"
            );
        }

        const codeNum = 5105 + state.bookings.length;
        const pickupOtp = String(1000 + ((codeNum * 37) % 8999));
        const dropOtp = String(1000 + ((codeNum * 53) % 8999));

        const approachCoordinates = matchedDriver
          ? buildRoutePolyline(
              [matchedDriver.currentLocation.lat, matchedDriver.currentLocation.lng],
              [payload.pickup.lat, payload.pickup.lng],
              8
            )
          : [];
        const approachDist = matchedDriver
          ? computeHaversineKm(matchedDriver.currentLocation, payload.pickup)
          : arrivalEtaMinutes;

        const now = Date.now();
        const offeredDriver = !matchedDriver ? firstEligibleDriver : undefined;

        const newBooking: BookingRecord = {
          id: `bkg_${now}`,
          code: `CM-${codeNum}`,
          tenantSlug: payload.tenantSlug,
          passengerId: payload.passengerId,
          driverId: matchedDriver?.id ?? null,
          vehicleId: matchedVehicle?.id ?? null,
          vehicleCategory: payload.vehicleCategory,
          bookingType: payload.bookingType,
          scheduledAt: payload.scheduledAt,
          pickup: payload.pickup,
          destination: payload.destination,
          distanceKm,
          etaMinutes: matchedDriver
            ? Math.max(2, Math.round(approachDist * 2.4))
            : arrivalEtaMinutes,
          estimatedFare,
          status: matchedDriver ? "assigned" : "requested",
          pickupOtp,
          dropOtp,
          createdAt: new Date().toISOString(),
          completedAt: null,
          routeCoordinates,
          routeProgressIndex: 0,
          approachCoordinates,
          approachProgressIndex: 0,
          offeredDriverId: offeredDriver?.id ?? null,
          offerExpiresAt: offeredDriver ? now + OFFER_WINDOW_MS : null,
          rejectedDriverIds: [],
          timeline: [
            {
              id: `tl_${now}_1`,
              label: `${payload.bookingType === "scheduled" ? "Scheduled" : "Instant"} ride requested`,
              timestamp: nowHhMm(),
            },
            ...(matchedDriver
              ? [
                  {
                    id: `tl_${now}_2`,
                    label: `Driver ${matchedDriver.fullName} assigned`,
                    timestamp: nowHhMm(),
                  },
                ]
              : offeredDriver
                ? [
                    {
                      id: `tl_${now}_2`,
                      label: `Offer sent to ${offeredDriver.fullName} (25s window)`,
                      timestamp: nowHhMm(),
                    },
                  ]
                : []),
          ],
        };

        const bookingBonusCoins = 10;

        set((prev) => ({
          bookings: [newBooking, ...prev.bookings],
          passengers: prev.passengers.map((p) =>
            p.id === payload.passengerId
              ? { ...p, rewardCoins: p.rewardCoins + bookingBonusCoins }
              : p
          ),
          drivers: matchedDriver
            ? prev.drivers.map((d) =>
                d.id === matchedDriver.id ? { ...d, availability: "on_trip" } : d
              )
            : prev.drivers,
          vehicles: matchedVehicle
            ? prev.vehicles.map((v) =>
                v.id === matchedVehicle.id ? { ...v, availability: "in_use" } : v
              )
            : prev.vehicles,
        }));

        return newBooking;
      },

      acceptRideOffer: (bookingId, driverId) => {
        const driver = get().drivers.find((d) => d.id === driverId);
        get().assignDriverToBooking(bookingId, driverId, driver?.fullName ?? "Driver");
      },

      declineOrExpireOffer: (bookingId, driverId, reason) => {
        set((state) => {
          const booking = state.bookings.find((b) => b.id === bookingId);
          if (!booking || booking.status !== "requested") return state;

          const prevDriver = state.drivers.find((d) => d.id === driverId);
          const nextRejected = Array.from(
            new Set([...(booking.rejectedDriverIds ?? []), driverId])
          );

          const nextDriver =
            state.drivers.find(
              (d) =>
                d.tenantSlug === booking.tenantSlug &&
                d.activeStatus === "active" &&
                d.availability === "available" &&
                !nextRejected.includes(d.id)
            ) ??
            state.drivers.find(
              (d) =>
                d.tenantSlug === booking.tenantSlug &&
                d.activeStatus === "active" &&
                !nextRejected.includes(d.id)
            ) ??
            null;

          const now = Date.now();
          const label =
            reason === "timeout"
              ? `No response in 25s from ${prevDriver?.fullName ?? "driver"}`
              : `Declined by ${prevDriver?.fullName ?? "driver"}`;

          return {
            bookings: state.bookings.map((b) =>
              b.id === bookingId
                ? {
                    ...b,
                    rejectedDriverIds: nextRejected,
                    offeredDriverId: nextDriver?.id ?? null,
                    offerExpiresAt: nextDriver ? now + OFFER_WINDOW_MS : null,
                    timeline: [
                      ...b.timeline,
                      {
                        id: `tl_${now}`,
                        label: nextDriver
                          ? `${label} · Redirected to ${nextDriver.fullName}`
                          : `${label} · Queued for dispatch`,
                        timestamp: nowHhMm(),
                      },
                    ],
                  }
                : b
            ),
          };
        });
      },

      assignDriverToBooking: (bookingId, driverId, actorLabel = "Dispatcher") => {
        set((state) => {
          const driver = state.drivers.find((d) => d.id === driverId);
          if (!driver) return state;

          const existingBooking = state.bookings.find((b) => b.id === bookingId);
          const previousDriverId = existingBooking?.driverId;
          const vehicle =
            state.vehicles.find((v) => v.id === driver.assignedVehicleId) ??
            state.vehicles.find(
              (v) => v.tenantSlug === driver.tenantSlug && v.availability !== "maintenance"
            );

          return {
            bookings: state.bookings.map((b) =>
              b.id === bookingId
                ? {
                    ...b,
                    driverId: driver.id,
                    vehicleId: vehicle?.id ?? b.vehicleId,
                    status: "assigned",
                    offeredDriverId: null,
                    offerExpiresAt: null,
                    etaMinutes: 5,
                    approachCoordinates: buildRoutePolyline(
                      [driver.currentLocation.lat, driver.currentLocation.lng],
                      [b.pickup.lat, b.pickup.lng],
                      8
                    ),
                    approachProgressIndex: 0,
                    timeline: [
                      ...b.timeline,
                      {
                        id: `tl_${Date.now()}`,
                        label: `${actorLabel} assigned ${driver.fullName}`,
                        timestamp: nowHhMm(),
                      },
                    ],
                  }
                : b
            ),
            drivers: state.drivers.map((d) => {
              if (d.id === driver.id) return { ...d, availability: "on_trip" };
              if (previousDriverId && d.id === previousDriverId) {
                return { ...d, availability: "available" };
              }
              return d;
            }),
            vehicles: state.vehicles.map((v) => {
              if (vehicle && v.id === vehicle.id) return { ...v, availability: "in_use" };
              return v;
            }),
            auditLogs: [
              {
                id: `aud_${Date.now()}`,
                actor: actorLabel,
                action: `Assigned driver ${driver.fullName}`,
                target: existingBooking?.code ?? bookingId,
                tenantSlug: driver.tenantSlug,
                timestamp: new Date().toISOString(),
              },
              ...state.auditLogs,
            ],
          };
        });
      },

      rejectBookingRequest: (bookingId, reason) => {
        get().cancelBooking(bookingId, `Rejected by dispatch: ${reason}`);
      },

      cancelBooking: (bookingId, reason) => {
        set((state) => {
          const booking = state.bookings.find((b) => b.id === bookingId);
          return {
            bookings: state.bookings.map((b) =>
              b.id === bookingId
                ? {
                    ...b,
                    status: "cancelled",
                    cancellationReason: reason,
                    timeline: [
                      ...b.timeline,
                      {
                        id: `tl_${Date.now()}`,
                        label: `Booking cancelled (${reason})`,
                        timestamp: nowHhMm(),
                      },
                    ],
                  }
                : b
            ),
            drivers: booking?.driverId
              ? state.drivers.map((d) =>
                  d.id === booking.driverId ? { ...d, availability: "available" } : d
                )
              : state.drivers,
            vehicles: booking?.vehicleId
              ? state.vehicles.map((v) =>
                  v.id === booking.vehicleId ? { ...v, availability: "available" } : v
                )
              : state.vehicles,
          };
        });
      },

      markDriverArrived: (bookingId) => {
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  status: "arrived",
                  etaMinutes: 0,
                  timeline: [
                    ...b.timeline,
                    {
                      id: `tl_${Date.now()}`,
                      label: "Driver arrived at pickup location",
                      timestamp: nowHhMm(),
                    },
                  ],
                }
              : b
          ),
        }));
      },

      verifyPickupOtpAndStart: (bookingId, otp) => {
        const booking = get().bookings.find((b) => b.id === bookingId);
        if (!booking) return { ok: false, error: "Booking not found." };
        if (otp.trim() !== booking.pickupOtp) {
          return {
            ok: false,
            error: `Incorrect Pickup OTP. Demo OTP for ${booking.code} is ${booking.pickupOtp}.`,
          };
        }

        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  status: "in_progress",
                  etaMinutes: Math.max(4, Math.round(b.distanceKm * 1.4)),
                  timeline: [
                    ...b.timeline,
                    {
                      id: `tl_${Date.now()}`,
                      label: "Pickup OTP verified · Trip started",
                      timestamp: nowHhMm(),
                    },
                  ],
                }
              : b
          ),
        }));
        return { ok: true };
      },

      completeTripAndCollectPayment: (bookingId) => {
        const booking = get().bookings.find((b) => b.id === bookingId);
        if (!booking) {
          return { ok: false, coinsAwarded: 0, fareCollected: 0, error: "Booking not found." };
        }
        const coinsAwarded = Math.max(15, Math.round(booking.estimatedFare * 0.1));

        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  status: "completed",
                  etaMinutes: 0,
                  coinsAwarded,
                  routeProgressIndex: Math.max(0, b.routeCoordinates.length - 1),
                  completedAt: new Date().toISOString(),
                  timeline: [
                    ...b.timeline,
                    {
                      id: `tl_${Date.now()}`,
                      label: `Ride ended & payment collected (₹${booking.estimatedFare}) · +${coinsAwarded} coins`,
                      timestamp: nowHhMm(),
                    },
                  ],
                }
              : b
          ),
          drivers: booking.driverId
            ? state.drivers.map((d) =>
                d.id === booking.driverId
                  ? {
                      ...d,
                      availability: "available",
                      totalTrips: d.totalTrips + 1,
                      earningsMonth: Math.round(d.earningsMonth + booking.estimatedFare * 0.78),
                    }
                  : d
              )
            : state.drivers,
          vehicles: booking.vehicleId
            ? state.vehicles.map((v) =>
                v.id === booking.vehicleId
                  ? {
                      ...v,
                      availability: "available",
                      odometerKm: Math.round(v.odometerKm + booking.distanceKm),
                    }
                  : v
              )
            : state.vehicles,
          passengers: state.passengers.map((p) =>
            p.id === booking.passengerId
              ? {
                  ...p,
                  totalTrips: p.totalTrips + 1,
                  totalKm: Number((p.totalKm + booking.distanceKm).toFixed(1)),
                  totalSpend: Number((p.totalSpend + booking.estimatedFare).toFixed(2)),
                  rewardCoins: p.rewardCoins + coinsAwarded,
                }
              : p
          ),
        }));

        return { ok: true, coinsAwarded, fareCollected: booking.estimatedFare };
      },

      setDriverAvailability: (driverId, availability) =>
        set((state) => ({
          drivers: state.drivers.map((d) => (d.id === driverId ? { ...d, availability } : d)),
        })),

      addDriver: (driver) => {
        const created: DriverRecord = {
          ...driver,
          id: `drv_${Date.now()}`,
          totalTrips: 0,
          earningsMonth: 0,
        };
        set((state) => ({ drivers: [created, ...state.drivers] }));
        return created;
      },

      updateDriver: (id, patch) =>
        set((state) => ({
          drivers: state.drivers.map((d) => (d.id === id ? { ...d, ...patch } : d)),
        })),

      deleteDriver: (id) =>
        set((state) => ({
          drivers: state.drivers.filter((d) => d.id !== id),
          vehicles: state.vehicles.map((v) =>
            v.assignedDriverId === id ? { ...v, assignedDriverId: null } : v
          ),
        })),

      addPassenger: (passenger) => {
        const created: PassengerRecord = {
          ...passenger,
          id: `px_${Date.now()}`,
          totalTrips: 0,
          totalKm: 0,
          totalSpend: 0,
          rewardCoins: 0,
        };
        set((state) => ({ passengers: [created, ...state.passengers] }));
        return created;
      },

      updatePassenger: (id, patch) =>
        set((state) => ({
          passengers: state.passengers.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),

      deletePassenger: (id) =>
        set((state) => ({
          passengers: state.passengers.filter((p) => p.id !== id),
        })),

      addVehicle: (vehicle) => {
        const created: VehicleRecord = { ...vehicle, id: `veh_${Date.now()}` };
        set((state) => ({ vehicles: [created, ...state.vehicles] }));
        return created;
      },

      updateVehicle: (id, patch) =>
        set((state) => ({
          vehicles: state.vehicles.map((v) => (v.id === id ? { ...v, ...patch } : v)),
        })),

      deleteVehicle: (id) =>
        set((state) => ({
          vehicles: state.vehicles.filter((v) => v.id !== id),
          drivers: state.drivers.map((d) =>
            d.assignedVehicleId === id ? { ...d, assignedVehicleId: null } : d
          ),
        })),

      addCompany: (company) => {
        const created: CompanyRecord = { ...company, id: `ten_${Date.now()}` };
        set((state) => ({ companies: [created, ...state.companies] }));
        return created;
      },

      updateCompany: (slug, patch) =>
        set((state) => ({
          companies: state.companies.map((c) => (c.slug === slug ? { ...c, ...patch } : c)),
        })),

      createComplaint: (complaint) => {
        const created: ComplaintRecord = {
          ...complaint,
          id: `cmp_${Date.now()}`,
          status: "open",
          assignedTo: "Marcus Sterling",
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ complaints: [created, ...state.complaints] }));
        return created;
      },

      updateComplaintStatus: (id, status, resolutionNote) =>
        set((state) => ({
          complaints: state.complaints.map((c) =>
            c.id === id ? { ...c, status, resolutionNote: resolutionNote ?? c.resolutionNote } : c
          ),
        })),

      triggerSos: (payload) => {
        const incident: SosIncidentRecord = {
          id: `sos_${Date.now()}`,
          tenantSlug: payload.tenantSlug,
          bookingCode: payload.bookingCode,
          triggeredByName: payload.triggeredByName,
          triggeredByRole: payload.triggeredByRole,
          location: {
            lat: payload.lat,
            lng: payload.lng,
            address: payload.address,
          },
          severity: "critical",
          status: "active",
          acknowledgedBy: null,
          createdAt: new Date().toISOString(),
          resolvedAt: null,
          notes: [`SOS triggered by ${payload.triggeredByName} (${payload.triggeredByRole}) in demo mode.`],
        };
        set((state) => ({ sosIncidents: [incident, ...state.sosIncidents] }));
        return incident;
      },

      acknowledgeSos: (id, actorName) =>
        set((state) => ({
          sosIncidents: state.sosIncidents.map((s) =>
            s.id === id
              ? {
                  ...s,
                  status: "acknowledged",
                  acknowledgedBy: actorName,
                  notes: [...s.notes, `Acknowledged by ${actorName} at ${nowHhMm()}`],
                }
              : s
          ),
        })),

      resolveSos: (id, resolutionNote) =>
        set((state) => ({
          sosIncidents: state.sosIncidents.map((s) =>
            s.id === id
              ? {
                  ...s,
                  status: "resolved",
                  resolvedAt: new Date().toISOString(),
                  notes: [...s.notes, `Resolved: ${resolutionNote}`],
                }
              : s
          ),
        })),

      updateSupportTicket: (id, status) =>
        set((state) => ({
          supportTickets: state.supportTickets.map((t) =>
            t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t
          ),
        })),

      resetDemoState: () =>
        set({
          companies: INITIAL_COMPANIES,
          drivers: INITIAL_DRIVERS,
          passengers: INITIAL_PASSENGERS,
          vehicles: INITIAL_VEHICLES,
          bookings: INITIAL_BOOKINGS,
          complaints: INITIAL_COMPLAINTS,
          sosIncidents: INITIAL_SOS_INCIDENTS,
          auditLogs: INITIAL_AUDIT_LOGS,
          supportTickets: INITIAL_SUPPORT_TICKETS,
          gpsSimulationRunning: true,
        }),
    }),
    {
      name: "corporate-mobility-demo-v6",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage
      ),
    }
  )
);
