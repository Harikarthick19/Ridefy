"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Building2, LogOut, User } from "lucide-react";
import { authService } from "@/features/auth/service";
import { useSessionStore } from "@/stores/session-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/shared/status-badge";

export function UserProfileMenu() {
  const router = useRouter();
  const session = useSessionStore((s) => s.session);
  const clearSession = useSessionStore((s) => s.clearSession);

  if (!session) return null;

  const { user, activeRole } = session;
  const initials = user.fullName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await authService.logout();
    clearSession();
    router.push("/login");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-[var(--soft)] focus-visible:outline-none cursor-pointer"
          aria-label="Open user profile menu"
        >
          <Avatar className="h-8 w-8 border border-[var(--line)]">
            <AvatarImage src={user.avatarUrl} alt={user.fullName} />
            <AvatarFallback className="bg-[var(--acc)] font-serif-editorial text-sm text-[var(--on)]">
              {initials}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="space-y-1">
          <p className="text-xs font-semibold text-[var(--ink)]">{user.fullName}</p>
          <p className="text-[11px] font-normal text-[var(--muted)] truncate">{user.email}</p>
          <div className="pt-1">
            <StatusBadge label={activeRole.replace("_", " ")} intent="success" />
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {user.memberships.length > 0 && (
          <DropdownMenuItem onClick={() => router.push("/select-company")}>
            <Building2 className="h-4 w-4 text-[var(--muted)]" />
            <span>Switch Organization</span>
          </DropdownMenuItem>
        )}
        {(activeRole === "driver" || activeRole === "passenger") && (
          <DropdownMenuItem
            onClick={() =>
              router.push(activeRole === "driver" ? "/driver/profile" : "/passenger/profile")
            }
          >
            <User className="h-4 w-4 text-[var(--muted)]" />
            <span>My Profile</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="text-[#b42318] focus:text-[#b42318]">
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
