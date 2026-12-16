import type { UserRole } from "@/types/domain";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon:
    | "layout-dashboard"
    | "building-2"
    | "credit-card"
    | "bar-chart-3"
    | "activity"
    | "users"
    | "shield-check"
    | "life-buoy"
    | "settings"
    | "car"
    | "user-check"
    | "calendar-clock"
    | "git-branch"
    | "map-pin"
    | "history"
    | "message-square-warning"
    | "siren"
    | "radio"
    | "ban"
    | "navigation"
    | "user"
    | "plus-circle"
    | "bell";
  milestone?: number;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export function getNavigationForRole(role: UserRole, tenantSlug?: string | null): NavGroup[] {
  const slug = tenantSlug ?? "ravi-cabs";

  switch (role) {
    case "super_admin":
      return [
        {
          title: "Platform",
          items: [
            { id: "sa-dashboard", label: "Dashboard", href: "/super-admin/dashboard", icon: "layout-dashboard" },
            { id: "sa-orgs", label: "Organizations", href: "/super-admin/organizations", icon: "building-2" },
            { id: "sa-subs", label: "Subscriptions", href: "/super-admin/subscriptions", icon: "credit-card" },
            { id: "sa-analytics", label: "Usage Analytics", href: "/super-admin/analytics", icon: "bar-chart-3" },
            { id: "sa-health", label: "System Health", href: "/super-admin/system-health", icon: "activity" },
          ],
        },
        {
          title: "Governance",
          items: [
            { id: "sa-users", label: "Platform Users", href: "/super-admin/users", icon: "users" },
            { id: "sa-audit", label: "Audit Logs", href: "/super-admin/audit-logs", icon: "shield-check" },
            { id: "sa-support", label: "Support", href: "/super-admin/support", icon: "life-buoy" },
            { id: "sa-settings", label: "Global Settings", href: "/super-admin/settings", icon: "settings" },
          ],
        },
      ];

    case "company_admin":
      return [
        {
          title: "Overview",
          items: [
            { id: "ca-dashboard", label: "Dashboard", href: `/company/${slug}/dashboard`, icon: "layout-dashboard" },
            { id: "ca-tracking", label: "Live Tracking", href: `/company/${slug}/tracking`, icon: "map-pin" },
            { id: "ca-analytics", label: "Analytics", href: `/company/${slug}/analytics`, icon: "bar-chart-3" },
          ],
        },
        {
          title: "Fleet & People",
          items: [
            { id: "ca-drivers", label: "Drivers", href: `/company/${slug}/drivers`, icon: "user-check" },
            { id: "ca-passengers", label: "Passengers", href: `/company/${slug}/passengers`, icon: "users" },
            { id: "ca-vehicles", label: "Vehicles", href: `/company/${slug}/vehicles`, icon: "car" },
          ],
        },
        {
          title: "Operations",
          items: [
            { id: "ca-bookings", label: "Bookings", href: `/company/${slug}/bookings`, icon: "calendar-clock" },
            { id: "ca-allocation", label: "Driver Allocation", href: `/company/${slug}/allocation`, icon: "git-branch" },
            { id: "ca-history", label: "Trip History", href: `/company/${slug}/history`, icon: "history" },
          ],
        },
        {
          title: "Safety & Admin",
          items: [
            { id: "ca-complaints", label: "Complaints", href: `/company/${slug}/complaints`, icon: "message-square-warning" },
            { id: "ca-sos", label: "SOS Incidents", href: `/company/${slug}/sos`, icon: "siren" },
            { id: "ca-billing", label: "Billing", href: `/company/${slug}/billing`, icon: "credit-card" },
            { id: "ca-settings", label: "Settings", href: `/company/${slug}/settings`, icon: "settings" },
            { id: "ca-onboarding", label: "Company Setup", href: "/company/onboarding", icon: "building-2" },
          ],
        },
      ];

    case "dispatcher":
      return [
        {
          title: "Dispatch Center",
          items: [
            { id: "dp-dashboard", label: "Live Desk", href: "/dispatcher/dashboard", icon: "layout-dashboard" },
            { id: "dp-requests", label: "Ride Requests", href: "/dispatcher/requests", icon: "radio" },
            { id: "dp-allocation", label: "Allocation", href: "/dispatcher/allocation", icon: "git-branch" },
            { id: "dp-tracking", label: "Live Map", href: "/dispatcher/tracking", icon: "map-pin" },
            { id: "dp-cancellations", label: "Cancellations", href: "/dispatcher/cancellations", icon: "ban" },
            { id: "dp-incidents", label: "Incidents & SOS", href: "/dispatcher/incidents", icon: "siren" },
          ],
        },
      ];

    case "driver":
      return [
        {
          title: "Driver Portal",
          items: [
            { id: "dr-dashboard", label: "Dashboard", href: "/driver/dashboard", icon: "layout-dashboard" },
            { id: "dr-requests", label: "Requests", href: "/driver/requests", icon: "radio" },
            { id: "dr-active", label: "Active Trip", href: "/driver/active-trip", icon: "navigation" },
            { id: "dr-history", label: "Trip History", href: "/driver/history", icon: "history" },
            { id: "dr-profile", label: "Profile & Docs", href: "/driver/profile", icon: "user" },
            { id: "dr-support", label: "Support", href: "/driver/support", icon: "life-buoy" },
          ],
        },
      ];

    case "passenger":
      return [
        {
          title: "Ride Experience",
          items: [
            { id: "px-dashboard", label: "Home", href: "/passenger/dashboard", icon: "layout-dashboard" },
            { id: "px-book", label: "Book Ride", href: "/passenger/book", icon: "plus-circle" },
            { id: "px-tracking", label: "Live Ride", href: "/passenger/tracking", icon: "map-pin" },
            { id: "px-trips", label: "My Trips", href: "/passenger/trips", icon: "history" },
            { id: "px-complaints", label: "Help & Complaints", href: "/passenger/complaints", icon: "message-square-warning" },
            { id: "px-notifications", label: "Notifications", href: "/passenger/notifications", icon: "bell" },
            { id: "px-sos", label: "Emergency SOS", href: "/passenger/sos", icon: "siren" },
            { id: "px-profile", label: "Profile", href: "/passenger/profile", icon: "user" },
          ],
        },
      ];
  }
}
