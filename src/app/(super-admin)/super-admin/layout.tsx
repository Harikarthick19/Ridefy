"use client";

import * as React from "react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { SuperAdminSubNav } from "@/components/layout/super-admin-subnav";

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkspaceShell allowedRoles={["super_admin"]} headerTitle="Platform Administration">
      <SuperAdminSubNav />
      {children}
    </WorkspaceShell>
  );
}
