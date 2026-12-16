"use client";

import * as React from "react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";

export default function PassengerLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkspaceShell allowedRoles={["passenger"]} headerTitle="Commuter Portal">
      {children}
    </WorkspaceShell>
  );
}
