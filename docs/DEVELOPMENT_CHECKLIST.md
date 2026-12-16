# Corporate Mobility — Development & Demo Readiness Status

**Organization:** Sarbajira Software Systems  
**Adapter Mode:** `NEXT_PUBLIC_DATA_ADAPTER=mock` (Centralized frontend demonstration store with OpenStreetMap Leaflet tiles)

## Completed Demo Modules

- **Authentication (Demo Mode):** `/login`, `/verify-otp` (predefined demo OTP `123456` with simulated SMS/Voice notice), `/select-company`, plus 1-click Demo Role Presets.
- **Interactive Mapping & GPS Simulator:** Dynamic Leaflet + React Leaflet + OpenStreetMap tiles (`src/components/maps/fleet-map.tsx`), custom pickup/destination/driver pins, route polylines, zoom/recenter controls, and global Start/Pause `DEMO GPS` movement ticker (`src/components/maps/demo-gps-ticker.tsx`).
- **Passenger Portal (`/passenger/*`):** Dashboard, Map-First Book a Ride (Route → Vehicle Selection → Confirmation → Searching → Driver Assigned + OTPs), Live Ride Tracking, Trip History, Complaints, Notifications, Emergency SOS, and Profile.
- **Dispatcher Portal (`/dispatcher/*`):** 3-Pane Map-First Operations Desk, Incoming Requests, Driver Allocation, Live Map, Cancellations & Reassignment, Incidents & SOS.
- **Driver Portal (`/driver/*`):** Online/Offline availability toggle, Incoming Requests (Accept/Reject), Active Trip with Pickup & Drop OTP verification, Trip History, Profile & Compliance Docs, Support & Driver SOS.
- **Company Admin Portal (`/company/[tenantSlug]/*` & `/company/onboarding`):** Dashboard with 6 KPIs + Live Fleet Map, Drivers CRUD, Passengers CRUD, Vehicles CRUD, Bookings management, Allocation, Live Tracking, Trip History, Complaints, SOS, Recharts Analytics, Billing, Settings, and 7-Step Company Onboarding Wizard.
- **Super Admin Portal (`/super-admin/*`):** Platform Dashboard, Organizations, Subscriptions, Analytics, System Health, Users, Audit Logs, Support, Global Settings.

## Pending Backend Integrations

- Python FastAPI REST endpoints (`src/lib/api/client.ts` adapter ready)
- PostgreSQL persistence
- Socket.IO live server telemetry
- Live SMS, Voice OTP, and AI Voice/Complaint providers
