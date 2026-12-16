"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Building2, Plus } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import type { CompanyRecord } from "@/features/demo/types";
import { DataTable, type DataColumn } from "@/components/shared/data-table";
import { SearchFilter } from "@/components/shared/search-filter";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast";

export default function SuperAdminOrganizationsPage() {
  const { toast } = useToast();
  const companies = useDemoStore((s) => s.companies);
  const updateCompany = useDemoStore((s) => s.updateCompany);

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const filtered = companies.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q);
    }
    return true;
  });

  const columns: DataColumn<CompanyRecord>[] = [
    {
      key: "org",
      header: "Organization",
      render: (r) => (
        <div className="flex items-center gap-3">
          <Image
            src={r.logoUrl}
            alt={r.name}
            width={34}
            height={34}
            className="h-8 w-8 rounded-[8px] border border-[var(--line)] bg-white p-0.5"
          />
          <div>
            <p className="text-xs font-semibold text-[var(--ink)]">{r.name}</p>
            <p className="font-mono text-[11px] text-[var(--muted)]">{r.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "industry",
      header: "Industry",
      render: (r) => <span className="text-xs text-[var(--muted)]">{r.industry}</span>,
    },
    {
      key: "plan",
      header: "Plan",
      render: (r) => <StatusBadge label={r.planTier} intent="info" showDot={false} />,
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <StatusBadge
          label={r.status}
          intent={r.status === "active" ? "success" : "danger"}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href={`/company/${r.slug}/dashboard`}>Open</Link>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              const next = r.status === "active" ? "suspended" : "active";
              updateCompany(r.slug, { status: next });
              toast({ title: `${r.name} marked ${next}`, intent: "info" });
            }}
          >
            {r.status === "active" ? "Suspend" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Organizations Directory
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Manage multi-tenant enterprise workspaces on Corporate Mobility.
          </p>
        </div>
        <Button asChild>
          <Link href="/company/onboarding">
            <Plus className="h-4 w-4" />
            Onboard New Company
          </Link>
        </Button>
      </div>

      <SearchFilter
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search organization or industry..."
        filterValue={statusFilter}
        onFilterChange={setStatusFilter}
        filterOptions={[
          { label: "All Statuses", value: "all" },
          { label: "Active", value: "active" },
          { label: "Suspended", value: "suspended" },
        ]}
        onReset={() => {
          setSearch("");
          setStatusFilter("all");
        }}
      />

      <DataTable
        rows={filtered}
        columns={columns}
        rowKey={(r) => r.id}
        emptyState={
          <EmptyState
            icon={Building2}
            title="No organizations match"
            description="Adjust filters or onboard a new organization."
          />
        }
      />
    </div>
  );
}
