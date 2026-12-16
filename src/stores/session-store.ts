"use client";

import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";
import type { OtpChallengeResponse } from "@/features/auth/types";
import type { AuthSession, NotificationItem, UserRole } from "@/types/domain";
import { MOCK_NOTIFICATIONS } from "@/features/auth/mock-fixtures";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

interface SessionState {
  session: AuthSession | null;
  pendingChallenge: OtpChallengeResponse | null;
  notifications: NotificationItem[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setPendingChallenge: (challenge: OtpChallengeResponse | null) => void;
  setSession: (session: AuthSession | null) => void;
  switchTenant: (tenantSlug: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      session: null,
      pendingChallenge: null,
      notifications: MOCK_NOTIFICATIONS,
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setPendingChallenge: (challenge) => set({ pendingChallenge: challenge }),
      setSession: (session) => set({ session, pendingChallenge: null }),
      switchTenant: (tenantSlug) => {
        const current = get().session;
        if (!current) return;
        const membership = current.user.memberships.find((m) => m.tenantSlug === tenantSlug);
        if (!membership && current.user.role !== "super_admin") return;

        set({
          session: {
            ...current,
            activeTenantSlug: tenantSlug,
            activeRole:
              current.user.role === "super_admin"
                ? "super_admin"
                : (membership?.role ?? current.activeRole),
          },
        });
      },
      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((item) =>
            item.id === id ? { ...item, read: true } : item
          ),
        })),
      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((item) => ({ ...item, read: true })),
        })),
      clearSession: () => set({ session: null, pendingChallenge: null }),
    }),
    {
      name: "corporate-mobility-session-v4",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.sessionStorage : noopStorage
      ),
      partialize: (state) => ({
        session: state.session,
        pendingChallenge: state.pendingChallenge,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export function getDefaultRouteForRole(role: UserRole, tenantSlug?: string | null): string {
  switch (role) {
    case "super_admin":
      return "/super-admin/dashboard";
    case "company_admin":
      return tenantSlug ? `/company/${tenantSlug}/dashboard` : "/select-company";
    case "dispatcher":
      return "/dispatcher/dashboard";
    case "driver":
      return "/driver/dashboard";
    case "passenger":
      return "/passenger/dashboard";
  }
}
