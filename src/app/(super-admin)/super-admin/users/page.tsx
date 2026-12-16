"use client";

import * as React from "react";
import Image from "next/image";
import { MOCK_USERS } from "@/features/auth/mock-fixtures";
import { DataTable, type DataColumn } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import type { AuthUser } from "@/types/domain";

export default function SuperAdminUsersPage() {
  const users = Object.values(MOCK_USERS);

  const columns: DataColumn<AuthUser>[] = [
    {
      key: "user",
      header: "Platform User",
      render: (r) => (
        <div className="flex items-center gap-3">
          <Image
            src={r.avatarUrl}
            alt={r.fullName}
            width={34}
            height={34}
            className="h-8 w-8 rounded-full border border-[var(--line)]"
          />
          <div>
            <p className="text-xs font-semibold">{r.fullName}</p>
            <p className="text-[11px] text-[var(--muted)]">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (r) => <StatusBadge label={r.role.replace("_", " ")} intent="info" showDot={false} />,
    },
    {
      key: "tenants",
      header: "Memberships",
      render: (r) => (
        <span className="text-xs text-[var(--muted)]">
          {r.memberships.map((m) => m.tenantName).join(", ")}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Platform Users
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Demo role identities provisioned across Corporate Mobility workspaces.
        </p>
      </div>
      <DataTable rows={users} columns={columns} rowKey={(r) => r.id} />
    </div>
  );
}
