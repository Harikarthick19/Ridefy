"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { useSessionStore } from "@/stores/session-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";

export default function PassengerNotificationsPage() {
  const notifications = useSessionStore((s) => s.notifications);
  const markRead = useSessionStore((s) => s.markNotificationRead);
  const markAllRead = useSessionStore((s) => s.markAllNotificationsRead);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Ride Alerts &amp; Notifications
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Booking confirmations, driver arrival updates, and trip receipts.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllRead}>
          <CheckCheck className="h-4 w-4" />
          Mark all read
        </Button>
      </div>

      <div className="space-y-3">
        {notifications.map((item) => (
          <Card key={item.id} className={!item.read ? "border-[var(--line)] bg-[var(--soft)]/30" : ""}>
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--paper)] text-[var(--acc)]">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[var(--ink)]">{item.title}</p>
                    {!item.read && <StatusBadge label="New" intent="info" showDot={false} />}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">{item.message}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!item.read && (
                  <Button variant="ghost" size="sm" onClick={() => markRead(item.id)}>
                    Mark read
                  </Button>
                )}
                <Button asChild variant="outline" size="sm">
                  <Link href="/passenger/tracking">View Ride</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
