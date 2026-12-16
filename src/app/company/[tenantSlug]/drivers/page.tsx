"use client";

import * as React from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Edit3, Plus, Trash2, UserCheck } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import type { DriverRecord } from "@/features/demo/types";
import { DataTable, type DataColumn } from "@/components/shared/data-table";
import { SearchFilter } from "@/components/shared/search-filter";
import { StatusBadge } from "@/components/shared/status-badge";
import { ProfilePanel } from "@/components/shared/profile-panel";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/shared/toast";

const DRIVER_AVATAR_POOL = [
  "/assets/avatars/driver-vikram.svg",
  "/assets/avatars/drivers/rohan-sharma.svg",
  "/assets/avatars/drivers/daniel-lin.svg",
  "/assets/avatars/drivers/carlos-mendez.svg",
  "/assets/avatars/drivers/amit-kulkarni.svg",
  "/assets/avatars/drivers/maya-thomas.svg",
];

export default function CompanyDriversPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { toast } = useToast();

  const drivers = useDemoStore((s) => s.drivers);
  const vehicles = useDemoStore((s) => s.vehicles);
  const bookings = useDemoStore((s) => s.bookings);
  const addDriver = useDemoStore((s) => s.addDriver);
  const updateDriver = useDemoStore((s) => s.updateDriver);
  const deleteDriver = useDemoStore((s) => s.deleteDriver);

  const tenantDrivers = drivers.filter((d) => d.tenantSlug === tenantSlug);
  const tenantVehicles = vehicles.filter((v) => v.tenantSlug === tenantSlug);

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [selected, setSelected] = React.useState<DriverRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<DriverRecord | null>(null);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<DriverRecord | null>(null);
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [licenseNumber, setLicenseNumber] = React.useState("");
  const [assignedVehicleId, setAssignedVehicleId] = React.useState("");
  const [verificationStatus, setVerificationStatus] =
    React.useState<DriverRecord["verificationStatus"]>("verified");

  const filtered = tenantDrivers.filter((d) => {
    if (statusFilter === "active" && d.activeStatus !== "active") return false;
    if (statusFilter === "inactive" && d.activeStatus !== "inactive") return false;
    if (statusFilter === "available" && d.availability !== "available") return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        d.fullName.toLowerCase().includes(q) ||
        d.licenseNumber.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openAdd = () => {
    setEditing(null);
    setFullName("");
    setEmail("");
    setPhone("");
    setLicenseNumber("DL-CA-900124");
    setAssignedVehicleId("");
    setVerificationStatus("verified");
    setFormOpen(true);
  };

  const openEdit = (drv: DriverRecord) => {
    setEditing(drv);
    setFullName(drv.fullName);
    setEmail(drv.email);
    setPhone(drv.phone);
    setLicenseNumber(drv.licenseNumber);
    setAssignedVehicleId(drv.assignedVehicleId ?? "");
    setVerificationStatus(drv.verificationStatus);
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      toast({ title: "Name and email are required", intent: "warning" });
      return;
    }

    if (editing) {
      updateDriver(editing.id, {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        licenseNumber: licenseNumber.trim(),
        assignedVehicleId: assignedVehicleId || null,
        verificationStatus,
      });
      toast({ title: `Updated driver ${fullName}`, intent: "success" });
    } else {
      const avatarUrl =
        DRIVER_AVATAR_POOL[tenantDrivers.length % DRIVER_AVATAR_POOL.length] ??
        "/assets/avatars/driver-vikram.svg";
      addDriver({
        tenantSlug,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || "+1 408 555 0195",
        avatarUrl,
        licenseNumber: licenseNumber.trim(),
        licenseExpiry: "2028-12-31",
        verificationStatus,
        availability: "available",
        activeStatus: "active",
        assignedVehicleId: assignedVehicleId || null,
        rating: 5.0,
        currentLocation: {
          lat: 11.0183,
          lng: 76.9688,
          address: "Gandhipuram Hub, Coimbatore",
          updatedAt: new Date().toISOString(),
        },
        documents: [{ name: "Commercial Driver License", status: "verified", expiry: "2028-12-31" }],
      });
      toast({ title: `Added driver ${fullName}`, intent: "success" });
    }
    setFormOpen(false);
  };

  const columns: DataColumn<DriverRecord>[] = [
    {
      key: "driver",
      header: "Driver",
      render: (r) => (
        <div className="flex items-center gap-3">
          <Image
            src={r.avatarUrl}
            alt={r.fullName}
            width={36}
            height={36}
            className="h-9 w-9 rounded-full border border-[var(--line)] bg-white"
          />
          <div>
            <p className="text-xs font-semibold text-[var(--ink)]">{r.fullName}</p>
            <p className="text-[11px] text-[var(--muted)]">{r.phone}</p>
          </div>
        </div>
      ),
    },
    {
      key: "license",
      header: "License & Verification",
      render: (r) => (
        <div className="space-y-1">
          <p className="font-mono text-xs text-[var(--ink)]">{r.licenseNumber}</p>
          <StatusBadge
            label={r.verificationStatus}
            intent={r.verificationStatus === "verified" ? "success" : "warning"}
          />
        </div>
      ),
    },
    {
      key: "vehicle",
      header: "Assigned Vehicle",
      render: (r) => {
        const veh = tenantVehicles.find((v) => v.id === r.assignedVehicleId);
        return (
          <span className="text-xs text-[var(--ink)]">
            {veh ? `${veh.makeModel} (${veh.registrationPlate})` : "Unassigned"}
          </span>
        );
      },
    },
    {
      key: "availability",
      header: "Availability",
      render: (r) => (
        <StatusBadge
          label={r.activeStatus === "inactive" ? "Deactivated" : r.availability.replace("_", " ")}
          intent={
            r.activeStatus === "inactive"
              ? "danger"
              : r.availability === "available"
                ? "success"
                : "info"
          }
        />
      ),
    },
    {
      key: "stats",
      header: "Trips & Rating",
      render: (r) => (
        <span className="text-xs tabular-nums">
          {r.totalTrips} trips · ★ {r.rating}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)} aria-label="Edit driver">
            <Edit3 className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const nextActive = r.activeStatus === "active" ? "inactive" : "active";
              updateDriver(r.id, {
                activeStatus: nextActive,
                availability: nextActive === "inactive" ? "offline" : "available",
              });
              toast({
                title: nextActive === "active" ? "Driver activated" : "Driver deactivated",
                intent: "info",
              });
            }}
          >
            {r.activeStatus === "active" ? "Deactivate" : "Activate"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-[#b42318]"
            onClick={() => setDeleteTarget(r)}
            aria-label="Delete driver"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  const selectedDriverTrips = selected ? bookings.filter((b) => b.driverId === selected.id) : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Driver Management
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Isolated driver roster for {tenantSlug}. Click any driver to inspect documents and trip history.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Add Driver
        </Button>
      </div>

      <SearchFilter
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search driver name, license, or email..."
        filterValue={statusFilter}
        onFilterChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        filterOptions={[
          { label: "All Drivers", value: "all" },
          { label: "Active", value: "active" },
          { label: "Available Now", value: "available" },
          { label: "Deactivated", value: "inactive" },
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
        page={page}
        pageSize={8}
        onPageChange={setPage}
        onRowClick={(r) => setSelected(r)}
        emptyState={
          <EmptyState
            icon={UserCheck}
            title="No drivers found"
            description="Add a corporate fleet driver or adjust your search filter."
            actionLabel="Add Driver"
            onAction={openAdd}
          />
        }
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Driver" : "Add Fleet Driver"}</DialogTitle>
            <DialogDescription>
              Driver record scoped strictly to {tenantSlug}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="drv-name">Full Name</Label>
              <Input id="drv-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="drv-email">Email</Label>
                <Input id="drv-email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="drv-phone">Phone</Label>
                <Input id="drv-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="drv-lic">License Number</Label>
                <Input
                  id="drv-lic"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="drv-ver">Verification Status</Label>
                <Select
                  id="drv-ver"
                  value={verificationStatus}
                  onChange={(e) =>
                    setVerificationStatus(e.target.value as DriverRecord["verificationStatus"])
                  }
                >
                  <option value="verified">Verified</option>
                  <option value="pending">Pending</option>
                  <option value="expired">Expired</option>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="drv-veh">Assign Vehicle</Label>
              <Select
                id="drv-veh"
                value={assignedVehicleId}
                onChange={(e) => setAssignedVehicleId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {tenantVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.makeModel} ({v.registrationPlate})
                  </option>
                ))}
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Save Changes" : "Create Driver"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ProfilePanel
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.fullName ?? ""}
        subtitle={selected?.email}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              <Image
                src={selected.avatarUrl}
                alt={selected.fullName}
                width={56}
                height={56}
                className="h-14 w-14 rounded-full border border-[var(--line)]"
              />
              <div>
                <p className="text-sm font-semibold">{selected.fullName}</p>
                <p className="font-mono text-xs text-[var(--muted)]">{selected.licenseNumber}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Compliance Documents
              </p>
              {selected.documents.map((doc) => (
                <div
                  key={doc.name}
                  className="flex items-center justify-between rounded-[10px] border border-[var(--line)] p-3 text-xs"
                >
                  <div>
                    <p className="font-medium text-[var(--ink)]">{doc.name}</p>
                    <p className="text-[var(--muted)]">Exp: {doc.expiry}</p>
                  </div>
                  <StatusBadge
                    label={doc.status}
                    intent={doc.status === "verified" ? "success" : "warning"}
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Driver Trip History ({selectedDriverTrips.length})
              </p>
              {selectedDriverTrips.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">No trips logged yet.</p>
              ) : (
                selectedDriverTrips.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-[10px] border border-[var(--line)] p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between">
                      <span className="font-mono font-semibold">{b.code}</span>
                      <StatusBadge label={b.status} intent="info" />
                    </div>
                    <p className="text-[var(--muted)]">
                      {b.pickup.label} → {b.destination.label}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </ProfilePanel>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={() => setDeleteTarget(null)}
        title={`Remove driver ${deleteTarget?.fullName ?? ""}?`}
        description="This removes the driver record from this demo workspace."
        confirmLabel="Remove Driver"
        destructive={true}
        onConfirm={() => {
          if (deleteTarget) {
            deleteDriver(deleteTarget.id);
            toast({ title: "Driver removed", intent: "info" });
          }
        }}
      />
    </div>
  );
}
