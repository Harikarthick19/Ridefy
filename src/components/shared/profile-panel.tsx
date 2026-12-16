"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export interface ProfilePanelProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function ProfilePanel({ open, onClose, title, subtitle, children }: ProfilePanelProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-black/40"
        onClick={onClose}
      />
      <aside className="relative z-10 flex h-full w-full max-w-[440px] flex-col bg-[var(--card)] shadow-[-20px_0_60px_rgba(0,0,0,0.25)]">
        <div className="flex items-start justify-between border-b border-[var(--line)] px-6 py-5">
          <div className="min-w-0">
            <h2 className="truncate font-serif-editorial text-[26px] font-medium leading-tight text-[var(--ink)]">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 truncate text-xs text-[var(--muted)]">{subtitle}</p>}
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </aside>
    </div>
  );
}
