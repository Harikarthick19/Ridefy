import * as React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { OTPInput } from "@/components/shared/otp-input";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ToastProvider } from "@/components/shared/toast";
import { useSessionStore } from "@/stores/session-store";
import { MOCK_USERS } from "@/features/auth/mock-fixtures";

const mockReplace = vi.fn();
const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
  usePathname: () => "/company/ravi-cabs/dashboard",
}));

describe("OTPInput & WorkspaceShell isolation", () => {
  beforeEach(() => {
    mockReplace.mockReset();
    mockPush.mockReset();
    useSessionStore.setState({
      session: null,
      pendingChallenge: null,
      hasHydrated: true,
    });
  });

  it("handles pasting a 6-digit OTP code", () => {
    const onChange = vi.fn();
    render(<OTPInput value="" onChange={onChange} />);
    const firstInput = screen.getByLabelText("Digit 1 of 6");
    fireEvent.paste(firstInput, {
      clipboardData: { getData: () => "654321" },
    });
    expect(onChange).toHaveBeenCalledWith("654321");
  });

  it("redirects unauthorized role away from company workspace", () => {
    useSessionStore.setState({
      hasHydrated: true,
      session: {
        user: MOCK_USERS.driver,
        activeTenantSlug: "ravi-cabs",
        activeRole: "driver",
        isDemoSession: true,
        authenticatedAt: "2026-12-15T00:00:00Z",
      },
    });

    render(
      <ToastProvider>
        <WorkspaceShell
          allowedRoles={["company_admin"]}
          headerTitle="Company Workspace"
          tenantSlug="ravi-cabs"
        >
          <div>Secret Admin Data</div>
        </WorkspaceShell>
      </ToastProvider>
    );

    expect(screen.queryByText("Secret Admin Data")).not.toBeInTheDocument();
    expect(mockReplace).toHaveBeenCalledWith("/unauthorized");
  });

  it("blocks company_admin from accessing an unassigned tenant slug", () => {
    useSessionStore.setState({
      hasHydrated: true,
      session: {
        user: MOCK_USERS.company_admin,
        activeTenantSlug: "ravi-cabs",
        activeRole: "company_admin",
        isDemoSession: true,
        authenticatedAt: "2026-12-15T00:00:00Z",
      },
    });

    render(
      <ToastProvider>
        <WorkspaceShell
          allowedRoles={["company_admin"]}
          headerTitle="Company Workspace"
          tenantSlug="unauthorized-org"
        >
          <div>Other Tenant Data</div>
        </WorkspaceShell>
      </ToastProvider>
    );

    expect(screen.queryByText("Other Tenant Data")).not.toBeInTheDocument();
    expect(mockReplace).toHaveBeenCalledWith("/unauthorized");
  });

  it("renders workspace content for authorized company_admin and tenant", () => {
    useSessionStore.setState({
      hasHydrated: true,
      session: {
        user: MOCK_USERS.company_admin,
        activeTenantSlug: "ravi-cabs",
        activeRole: "company_admin",
        isDemoSession: true,
        authenticatedAt: "2026-12-15T00:00:00Z",
      },
    });

    render(
      <ToastProvider>
        <WorkspaceShell
          allowedRoles={["company_admin"]}
          headerTitle="Organization Mobility Workspace"
          tenantSlug="ravi-cabs"
        >
          <div>Authorized Apple Mobility Dashboard</div>
        </WorkspaceShell>
      </ToastProvider>
    );

    expect(screen.getByText("Authorized Apple Mobility Dashboard")).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
