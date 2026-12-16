import * as React from "react";
import { CompanyWorkspaceShell } from "@/components/layout/company-workspace-shell";

export default async function CompanyTenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  return <CompanyWorkspaceShell tenantSlug={tenantSlug}>{children}</CompanyWorkspaceShell>;
}
