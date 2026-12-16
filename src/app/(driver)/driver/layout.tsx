"use client";

import * as React from "react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkspaceShell allowedRoles={["driver"]} headerTitle="Driver Portal">
      {children}
    </WorkspaceShell>
  );
}
