"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export interface FilterOption {
  label: string;
  value: string;
}

export interface SearchFilterProps {
  search: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  filterLabel?: string;
  filterValue?: string;
  onFilterChange?: (val: string) => void;
  filterOptions?: FilterOption[];
  secondaryFilterLabel?: string;
  secondaryFilterValue?: string;
  onSecondaryFilterChange?: (val: string) => void;
  secondaryFilterOptions?: FilterOption[];
  onReset?: () => void;
  actions?: React.ReactNode;
}

export function SearchFilter({
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  filterValue,
  onFilterChange,
  filterOptions,
  secondaryFilterValue,
  onSecondaryFilterChange,
  secondaryFilterOptions,
  onReset,
  actions,
}: SearchFilterProps) {
  const hasActiveFilter =
    Boolean(search) ||
    Boolean(filterValue && filterValue !== "all") ||
    Boolean(secondaryFilterValue && secondaryFilterValue !== "all");

  return (
    <div className="flex flex-col gap-3 rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-10 pl-10 text-xs"
            aria-label={searchPlaceholder}
          />
        </div>

        {filterOptions && onFilterChange && (
          <Select
            value={filterValue ?? "all"}
            onChange={(e) => onFilterChange(e.target.value)}
            className="h-10 w-auto min-w-[145px] text-xs"
            aria-label="Primary filter"
          >
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        )}

        {secondaryFilterOptions && onSecondaryFilterChange && (
          <Select
            value={secondaryFilterValue ?? "all"}
            onChange={(e) => onSecondaryFilterChange(e.target.value)}
            className="h-10 w-auto min-w-[145px] text-xs"
            aria-label="Secondary filter"
          >
            {secondaryFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        )}

        {hasActiveFilter && onReset && (
          <Button type="button" variant="ghost" size="sm" onClick={onReset}>
            <X className="h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
