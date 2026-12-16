"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Pagination } from "@/components/shared/pagination";

export interface DataColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  rows: T[];
  columns: DataColumn<T>[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  emptyState?: React.ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  onRowClick,
  page = 1,
  pageSize = 8,
  onPageChange,
  emptyState,
}: DataTableProps<T>) {
  if (rows.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  const totalItems = rows.length;
  const pagedRows = onPageChange
    ? rows.slice((page - 1) * pageSize, page * pageSize)
    : rows;

  return (
    <div className="overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--card)]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--ink)] text-[11px] font-medium uppercase tracking-[1px] text-[var(--muted)]">
              {columns.map((col) => (
                <th key={col.key} className={cn("px-4 py-3.5 whitespace-nowrap", col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {pagedRows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  "transition-colors duration-150 hover:bg-[var(--paper)]/70",
                  onRowClick && "cursor-pointer"
                )}
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn("px-4 py-4 align-middle", col.className)}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {onPageChange && (
        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={totalItems}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
