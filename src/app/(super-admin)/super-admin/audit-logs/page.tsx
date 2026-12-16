"use client";

import * as React from "react";
import { useDemoStore } from "@/features/demo/demo-store";
import type { AuditLogRecord } from "@/features/demo/types";
import { DataTable, type DataColumn } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";

export default function SuperAdminAuditLogsPage() {
  const auditLogs = useDemoStore((s) => s.auditLogs);

  const columns: DataColumn<AuditLogRecord>[] = [
    {
      key: "actor",
      header: "Actor",
      render: (r) => <span className="text-xs font-semibold text-[var(--ink)]">{r.actor}</span>,
    },
    {
      key: "action",
      header: "Action",
      render: (r) => <span className="text-xs text-[#4B5059]">{r.action}</span>,
    },
    {
      key: "target",
      header: "Target",
      render: (r) => <span className="font-mono text-xs">{r.target}</span>,
    },
    {
      key: "tenant",
      header: "Scope",
      render: (r) => (
        <StatusBadge label={r.tenantSlug ?? "Global"} intent="neutral" showDot={false} />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Platform Audit Logs
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Records live demo governance and dispatch actions chronologically.
        </p>
      </div>
      <DataTable rows={auditLogs} columns={columns} rowKey={(r) => r.id} />
    </div>
  );
}
