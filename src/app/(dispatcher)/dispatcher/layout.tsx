"use client";

import * as React from "react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";

export default function DispatcherLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkspaceShell allowedRoles={["dispatcher"]} headerTitle="Dispatch Operations">
      {children}
    </WorkspaceShell>
  );
}
