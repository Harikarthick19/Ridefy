import type { Metadata } from "next";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ridefy by Sarbajira",
  description:
    "Multi-tenant enterprise cab booking, fleet operations, and corporate transportation management SaaS platform by Sarbajira Software Systems.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#ece8df] text-[#13211c] antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
