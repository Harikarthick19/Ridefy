"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { useSessionStore } from "@/stores/session-store";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

export function NotificationCenter({ tenantSlug }: { tenantSlug?: string | null }) {
  const notifications = useSessionStore((s) => s.notifications);
  const markRead = useSessionStore((s) => s.markNotificationRead);
  const markAllRead = useSessionStore((s) => s.markAllNotificationsRead);

  const scoped = notifications.filter(
    (item) => !tenantSlug || item.tenantSlug === null || item.tenantSlug === tenantSlug
  );
  const unreadCount = scoped.filter((item) => !item.read).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="relative inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)] cursor-pointer"
          aria-label={`Notifications (${unreadCount} unread)`}
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-[#b42318]" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[340px]">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
          <div className="flex items-center gap-2">
            <p className="font-serif-editorial text-base font-medium text-[var(--ink)]">
              Notifications
            </p>
            {unreadCount > 0 && <StatusBadge label={`${unreadCount} new`} intent="success" />}
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--acc)] hover:underline cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark read
            </button>
          )}
        </div>
        <div className="max-h-80 divide-y divide-[var(--line)] overflow-y-auto">
          {scoped.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[var(--muted)]">
              No notifications for this workspace.
            </div>
          ) : (
            scoped.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => markRead(item.id)}
                className={cn(
                  "block px-4 py-3 transition-colors duration-150 hover:bg-[var(--paper)]",
                  !item.read && "bg-[var(--soft)]/45"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-[var(--ink)]">{item.title}</p>
                  {!item.read && (
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--acc)]" />
                  )}
                </div>
                <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">{item.message}</p>
              </Link>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
