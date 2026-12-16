import { beforeEach, describe, expect, it } from "vitest";
import { useDemoStore } from "@/features/demo/demo-store";
import { LOCATION_PRESETS } from "@/features/demo/seed-data";

describe("Corporate Mobility end-to-end demo lifecycle & isolation", () => {
  beforeEach(() => {
    useDemoStore.getState().resetDemoState();
  });

  it("executes full Passenger booking -> Dispatcher assign -> OTP start -> GPS tick -> OTP complete", () => {
    const store = useDemoStore.getState();
    const pickup = LOCATION_PRESETS[0]!;
    const destination = LOCATION_PRESETS[2]!;

    const booking = store.createBooking({
      tenantSlug: "ravi-cabs",
      passengerId: "px_02",
      pickup,
      destination,
      vehicleCategory: "Ridefy Sedan",
      bookingType: "instant",
      scheduledAt: null,
      autoAssignDemoDriver: false,
    });

    expect(booking.status).toBe("requested");
    expect(booking.driverId).toBeNull();
    expect(booking.offeredDriverId).toBe("drv_01");
    expect(booking.offerExpiresAt).toBeGreaterThan(Date.now());
    expect(booking.routeCoordinates.length).toBeGreaterThan(2);

    // 25s timeout or decline redirects to the next available driver
    store.declineOrExpireOffer(booking.id, "drv_01", "timeout");
    const redirected = useDemoStore.getState().bookings.find((b) => b.id === booking.id)!;
    expect(redirected.rejectedDriverIds).toContain("drv_01");
    expect(redirected.offeredDriverId).toBe("drv_03");

    store.acceptRideOffer(booking.id, "drv_03");
    const afterAssign = useDemoStore.getState().bookings.find((b) => b.id === booking.id)!;
    expect(afterAssign.status).toBe("assigned");
    expect(afterAssign.driverId).toBe("drv_03");
    expect((afterAssign.approachCoordinates ?? []).length).toBeGreaterThan(2);

    // Approach GPS tick moves driver toward passenger pickup
    useDemoStore.getState().tickGpsSimulation();
    const afterApproachTick = useDemoStore.getState().bookings.find((b) => b.id === booking.id)!;
    expect(afterApproachTick.approachProgressIndex).toBe(1);

    const badOtp = store.verifyPickupOtpAndStart(booking.id, "0000");
    expect(badOtp.ok).toBe(false);

    const goodPickup = store.verifyPickupOtpAndStart(booking.id, booking.pickupOtp);
    expect(goodPickup.ok).toBe(true);

    const beforeTick = useDemoStore.getState().bookings.find((b) => b.id === booking.id)!;
    const prevIdx = beforeTick.routeProgressIndex;
    useDemoStore.getState().tickGpsSimulation();
    const afterTick = useDemoStore.getState().bookings.find((b) => b.id === booking.id)!;
    expect(afterTick.routeProgressIndex).toBeGreaterThan(prevIdx);

    const prevPx = useDemoStore.getState().passengers.find((p) => p.id === "px_02")!;
    const completedRes = useDemoStore.getState().completeTripAndCollectPayment(booking.id);
    expect(completedRes.ok).toBe(true);
    expect(completedRes.coinsAwarded).toBeGreaterThanOrEqual(15);

    const completed = useDemoStore.getState().bookings.find((b) => b.id === booking.id)!;
    expect(completed.status).toBe("completed");

    const updatedPx = useDemoStore.getState().passengers.find((p) => p.id === "px_02")!;
    expect(updatedPx.totalTrips).toBe(prevPx.totalTrips + 1);
    expect(updatedPx.totalSpend).toBeGreaterThan(prevPx.totalSpend);
    expect(updatedPx.rewardCoins).toBeGreaterThan(prevPx.rewardCoins);
  });

  it("maintains unique driver and passenger profile photos and separate vehicle imagery", () => {
    const { drivers, passengers, vehicles } = useDemoStore.getState();

    const driverAvatars = drivers.map((d) => d.avatarUrl);
    const passengerAvatars = passengers.map((p) => p.avatarUrl);
    const vehiclePhotos = new Set(vehicles.map((v) => v.photoUrl));

    expect(new Set(driverAvatars).size).toBe(driverAvatars.length);
    expect(new Set(passengerAvatars).size).toBe(passengerAvatars.length);

    for (const av of [...driverAvatars, ...passengerAvatars]) {
      expect(vehiclePhotos.has(av)).toBe(false);
    }
  });

  it("handles SOS trigger, acknowledgement, and resolution cleanly", () => {
    const store = useDemoStore.getState();
    const inc = store.triggerSos({
      tenantSlug: "ravi-cabs",
      bookingCode: "CM-5101",
      triggeredByName: "Arun Prakash",
      triggeredByRole: "passenger",
      lat: 11.0183,
      lng: 76.9688,
      address: "Gandhipuram, Coimbatore",
    });

    expect(inc.status).toBe("active");
    store.acknowledgeSos(inc.id, "Marcus Sterling");
    expect(useDemoStore.getState().sosIncidents[0]?.status).toBe("acknowledged");

    store.resolveSos(inc.id, "Verified safe");
    expect(useDemoStore.getState().sosIncidents[0]?.status).toBe("resolved");
  });
});
