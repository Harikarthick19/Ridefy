"use client";

import * as React from "react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { StudioSubNav } from "@/components/layout/studio-subnav";

export function CompanyWorkspaceShell({
  tenantSlug,
  children,
}: {
  tenantSlug: string;
  children: React.ReactNode;
}) {
  return (
    <WorkspaceShell
      allowedRoles={["company_admin", "super_admin"]}
      headerTitle="Operator Studio"
      tenantSlug={tenantSlug}
    >
      <StudioSubNav tenantSlug={tenantSlug} />
      {children}
    </WorkspaceShell>
  );
}
