# Ridefy

**Ridefy** is a standalone, multi-tenant enterprise cab booking, live dispatch, and corporate fleet operations web application built by **Harikarthick (`@Harikarthick19`)** with Next.js 16 App Router, React 19, TypeScript, Tailwind CSS, Zustand, and React Leaflet.

> **Project Identity & Ownership**
> This repository (`Harikarthick19/Ridefy`) is an independent personal project created and maintained by **Harikarthick**. It is **not** an official repository or production codebase of Sarbajira Software Systems or any external organization. (Demo tenant labels and sample UI headers inside the demo data are purely illustrative.)

---

## Disclaimer & Usage Terms (Important)

1. **Demonstration & Simulation Only:**
   - All authentication (`123456` OTP simulation), ride dispatch countdowns, live GPS coordinates (`DemoGpsTicker`), fare estimates (`INR`), reward coins, complaints, and SOS workflows run purely on client-side mock adapters (`NEXT_PUBLIC_DATA_ADAPTER=mock`) backed by browser storage (`sessionStorage` + `localStorage`).
   - **No real backend, PostgreSQL database, payment gateway, live SMS/voice OTP service, or real-time emergency dispatch is connected.** Do not use this demo for real-world transportation, billing, or safety-critical SOS dispatch.
2. **All Rights Reserved — No External Project Pull / Reuse:**
   - Although this repository is set to **Public** for portfolio viewing and technical evaluation, **no open-source license is granted** (see [LICENSE](./LICENSE)).
   - You may **not** copy, pull, merge, fork for reuse, redistribute, or incorporate any portion of this codebase into any personal, academic, or commercial/company project without prior written permission from **Harikarthick (`@Harikarthick19`)**.

---

## Core Features

### 1. Dual-Tab Live Booking & Dispatch Demo (`http://localhost:3000`)
- **Independent Tab Sessions:** Authentication uses `sessionStorage` (`corporate-mobility-session-v4`) so **Tab 1** can run as a **Passenger** while **Tab 2** runs simultaneously as a **Driver** on the same server.
- **Cross-Tab Real-Time Sync:** Operational state persists in `localStorage` (`corporate-mobility-demo-v6`) and synchronizes across open browser tabs via native `storage` event rehydration (`CrossTabDemoSync`).
- **25-Second Driver Offer Window (No Auto-Accept):** Incoming passenger requests show an explicit **Accept / Decline** countdown (`25s`). If the driver declines or does not respond in 25 seconds, `DemoGpsTicker` automatically redirects the offer to the next active available driver (`declineOrExpireOffer`).
- **Proximity Haptics & Live Distance Tracking:** Displays live driver distance (`km` / `m away`), ETA, dashed approach polyline, and triggers browser haptic feedback (`navigator.vibrate`) + notification toast when the driver is `<= 0.7 km` from pickup.
- **Pickup OTP Start & Swipe-to-Complete Drop-off:** Drivers start trips using a 4-digit Pickup OTP (`verifyPickupOtpAndStart`), then finish trips without a Drop OTP via an interactive slide bar / one-tap **End Ride & Collect Payment** control (`SwipeToComplete`).
- **Animated Celebration & Reward Coins:** Both Driver and Passenger receive an animated green-tick completion modal (`TripCompletedPopup`). Passengers earn `+10` coins per booking and `+10%` of fare (min `15` coins) on trip completion; drivers earn `78%` fare payout tracked on their dashboard.

### 2. Five Role-Isolated Portals (49 App Router Routes)
- **Passenger Portal (`/passenger/*`):** Full-bleed Tamil Nadu interactive map (`Ridefy Go`, `Ridefy Sedan`, `Ridefy XL`, `Ridefy Auto`, `Ridefy Moto`), scheduled/instant booking, live tracking, trip ticket history, Reward Coins balance, profile/contact editor, complaints, notifications, and SOS alert flow.
- **Driver Portal (`/driver/*`):** Online/Offline availability toggle, 25s incoming offer cards, monthly & daily INR earnings KPIs, live position map, active trip execution, history, compliance docs/profile, and support.
- **Dispatcher Control Center (`/dispatcher/*`):** Full-screen 3-column live desk with incoming queue filters, manual driver assignment/reassignment, cancellations, and SOS incident triage.
- **Company Admin Studio (`/company/[tenantSlug]/*` & `/company/onboarding`):** Organization KPIs, Recharts 7-day expenditure chart, fleet/driver/passenger/vehicle CRUD, bookings, live tracking, complaints, SOS, analytics, billing, branding/contrast validation (`resolveSafeTenantAccent`), and a 7-step company onboarding wizard.
- **Super Admin Platform Studio (`/super-admin/*`):** Multi-tenant overview, organizations, subscriptions, usage analytics, system health, users, audit logs, support, and global settings.

### 3. Tamil Nadu Regional Localization
- Currency formatted in **INR** (`Intl.NumberFormat("en-IN")`), distances in **km**, `+91` phone formats, Tamil Nadu RTO registration plates (`TN 66 AB 1234`, etc.), and 10 pre-seeded hubs across Coimbatore, Chennai, Madurai, and Tiruchirappalli.
- Interactive **Leaflet / React Leaflet** map (`FleetMap`) loaded SSR-safely (`next/dynamic`) with OpenStreetMap tiles, an automatic inline Coimbatore vector SVG fallback on tile error, custom `divIcon` pins, and deep links to Google Maps directions.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & Language** | Next.js `16.5.1` (App Router), React `19.3.1`, TypeScript `6.0.3` (strict) |
| **Styling & UI** | Tailwind CSS `4.3.5`, Radix UI primitives, Lucide React, CVA |
| **State & Data** | Zustand `5.1.0` (`sessionStorage` + `localStorage` persist), TanStack Query `5.108.7` |
| **Forms & Validation** | React Hook Form `7.93.0`, Zod `4.6.7`, `@hookform/resolvers` |
| **Maps & Charts** | Leaflet `1.9.4`, React Leaflet `5.0.0`, Recharts `3.11.3` |
| **Realtime & Utilities** | Socket.IO Client `4.8.4` (interface ready), `date-fns` `4.4.0` |
| **Testing & Tooling** | Vitest `5.1.2`, React Testing Library, Playwright `1.66.0`, ESLint `9` |

---

## Architecture & Documentation

A full 8-page technical architecture dossier covering system layers, cross-tab state diagrams, booking state machine, route map, and backend adapter boundaries is included in:
- [`docs/Ridefy-by-Sarbajira-Architecture-and-Features.pdf`](./docs/Ridefy-by-Sarbajira-Architecture-and-Features.pdf)

---

## Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template (defaults to NEXT_PUBLIC_DATA_ADAPTER=mock)
cp .env.example .env.local

# 3. Start development server
npm run dev

# 4. Run typecheck, lint, unit tests, and build
npm run typecheck
npm run lint
npm test
npm run build
```

Open `http://localhost:3000/login` in two browser tabs:
- **Tab 1:** Click **Passenger** demo preset -> Book a ride on `/passenger/book`
- **Tab 2:** Click **Driver** demo preset -> Accept within 25s on `/driver/dashboard` -> Verify Pickup OTP -> Swipe to End Ride & Collect Payment.
