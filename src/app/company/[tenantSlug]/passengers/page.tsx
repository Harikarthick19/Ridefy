"use client";

import * as React from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Edit3, Plus, Trash2, Users } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import type { PassengerRecord } from "@/features/demo/types";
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
import { formatCurrency, formatDistance } from "@/lib/utils";

const PASSENGER_AVATAR_POOL = [
  "/assets/avatars/passenger-priya.svg",
  "/assets/avatars/passengers/sophia-kim.svg",
  "/assets/avatars/passengers/neil-patel.svg",
  "/assets/avatars/passengers/olivia-hansen.svg",
  "/assets/avatars/passengers/dev-rao.svg",
  "/assets/avatars/passengers/liam-hughes.svg",
];

export default function CompanyPassengersPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { toast } = useToast();

  const companies = useDemoStore((s) => s.companies);
  const passengers = useDemoStore((s) => s.passengers);
  const bookings = useDemoStore((s) => s.bookings);
  const complaints = useDemoStore((s) => s.complaints);
  const addPassenger = useDemoStore((s) => s.addPassenger);
  const updatePassenger = useDemoStore((s) => s.updatePassenger);
  const deletePassenger = useDemoStore((s) => s.deletePassenger);

  const company = companies.find((c) => c.slug === tenantSlug) ?? companies[0];
  const tenantPassengers = passengers.filter((p) => p.tenantSlug === tenantSlug);

  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [selected, setSelected] = React.useState<PassengerRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<PassengerRecord | null>(null);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<PassengerRecord | null>(null);
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [department, setDepartment] = React.useState("Engineering");
  const [passengerType, setPassengerType] =
    React.useState<PassengerRecord["passengerType"]>("employee");
  const [emergencyContact, setEmergencyContact] = React.useState("");

  const filtered = tenantPassengers.filter((p) => {
    if (typeFilter !== "all" && p.passengerType !== typeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openAdd = () => {
    setEditing(null);
    setFullName("");
    setEmail("");
    setPhone("");
    setDepartment(company?.departments[0] ?? "Engineering");
    setPassengerType("employee");
    setEmergencyContact("");
    setFormOpen(true);
  };

  const openEdit = (px: PassengerRecord) => {
    setEditing(px);
    setFullName(px.fullName);
    setEmail(px.email);
    setPhone(px.phone);
    setDepartment(px.department);
    setPassengerType(px.passengerType);
    setEmergencyContact(px.emergencyContact);
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      toast({ title: "Name and email are required", intent: "warning" });
      return;
    }

    if (editing) {
      updatePassenger(editing.id, {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        department: department.trim(),
        passengerType,
        emergencyContact: emergencyContact.trim(),
      });
      toast({ title: `Updated passenger ${fullName}`, intent: "success" });
    } else {
      const avatarUrl =
        PASSENGER_AVATAR_POOL[tenantPassengers.length % PASSENGER_AVATAR_POOL.length] ??
        "/assets/avatars/passenger-priya.svg";
      addPassenger({
        tenantSlug,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || "+1 408 555 0199",
        avatarUrl,
        passengerType,
        department: department.trim(),
        status: "active",
        emergencyContact: emergencyContact.trim() || "Corporate Security Desk",
      });
      toast({ title: `Added passenger ${fullName}`, intent: "success" });
    }
    setFormOpen(false);
  };

  const columns: DataColumn<PassengerRecord>[] = [
    {
      key: "passenger",
      header: "Passenger",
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
            <p className="text-[11px] text-[var(--muted)]">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "dept",
      header: "Classification & Dept",
      render: (r) => (
        <div className="space-y-1">
          <p className="text-xs font-medium text-[var(--ink)]">{r.department}</p>
          <StatusBadge
            label={r.passengerType}
            intent={r.passengerType === "employee" ? "info" : "neutral"}
            showDot={false}
          />
        </div>
      ),
    },
    {
      key: "stats",
      header: "Trips & Distance",
      render: (r) => (
        <span className="text-xs tabular-nums">
          {r.totalTrips} rides · {formatDistance(r.totalKm, company?.distanceUnit)}
        </span>
      ),
    },
    {
      key: "spend",
      header: "Total Spend",
      render: (r) => (
        <span className="text-xs font-semibold text-[var(--ink)] tabular-nums">
          {formatCurrency(r.totalSpend, company?.currency)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)} aria-label="Edit passenger">
            <Edit3 className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-[#b42318]"
            onClick={() => setDeleteTarget(r)}
            aria-label="Delete passenger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  const selectedTrips = selected ? bookings.filter((b) => b.passengerId === selected.id) : [];
  const selectedComplaints = selected
    ? complaints.filter((c) => c.reporterName === selected.fullName && c.tenantSlug === tenantSlug)
    : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Passenger Directory
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Employees and corporate guests authorized for {company?.name ?? tenantSlug}.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Add Passenger
        </Button>
      </div>

      <SearchFilter
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search passenger, department, or email..."
        filterValue={typeFilter}
        onFilterChange={(val) => {
          setTypeFilter(val);
          setPage(1);
        }}
        filterOptions={[
          { label: "All Types", value: "all" },
          { label: "Employees", value: "employee" },
          { label: "Clients / Guests", value: "client" },
        ]}
        onReset={() => {
          setSearch("");
          setTypeFilter("all");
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
            icon={Users}
            title="No passengers found"
            description="Onboard employees or authorized clients to enable ride bookings."
            actionLabel="Add Passenger"
            onAction={openAdd}
          />
        }
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Passenger" : "Add Corporate Passenger"}</DialogTitle>
            <DialogDescription>Passenger access scoped strictly to {tenantSlug}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="px-name">Full Name</Label>
              <Input id="px-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="px-email">Corporate Email</Label>
                <Input id="px-email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="px-phone">Mobile Number</Label>
                <Input id="px-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="px-type">Classification</Label>
                <Select
                  id="px-type"
                  value={passengerType}
                  onChange={(e) =>
                    setPassengerType(e.target.value as PassengerRecord["passengerType"])
                  }
                >
                  <option value="employee">Employee</option>
                  <option value="client">Client / Guest</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="px-dept">Department</Label>
                <Input
                  id="px-dept"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="px-emg">Emergency Contact</Label>
              <Input
                id="px-emg"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Save Changes" : "Create Passenger"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ProfilePanel
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.fullName ?? ""}
        subtitle={`${selected?.department ?? ""} · ${selected?.passengerType ?? ""}`}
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
                <p className="text-xs text-[var(--muted)]">{selected.phone}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-[10px] border border-[var(--line)] p-3 text-center text-xs">
              <div>
                <p className="text-[var(--muted)]">Trips</p>
                <p className="mt-0.5 font-semibold">{selected.totalTrips}</p>
              </div>
              <div>
                <p className="text-[var(--muted)]">Distance</p>
                <p className="mt-0.5 font-semibold">
                  {formatDistance(selected.totalKm, company?.distanceUnit)}
                </p>
              </div>
              <div>
                <p className="text-[var(--muted)]">Spend</p>
                <p className="mt-0.5 font-semibold">
                  {formatCurrency(selected.totalSpend, company?.currency)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Travel History ({selectedTrips.length})
              </p>
              {selectedTrips.map((b) => (
                <div key={b.id} className="rounded-[10px] border border-[var(--line)] p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="font-mono font-semibold">{b.code}</span>
                    <StatusBadge label={b.status} intent="info" />
                  </div>
                  <p className="mt-1 text-[var(--muted)]">
                    {b.pickup.label} → {b.destination.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Complaints ({selectedComplaints.length})
              </p>
              {selectedComplaints.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">No complaints filed.</p>
              ) : (
                selectedComplaints.map((c) => (
                  <div key={c.id} className="rounded-[10px] border border-[var(--line)] p-3 text-xs">
                    <p className="font-semibold text-[var(--ink)]">{c.subject}</p>
                    <p className="mt-0.5 text-[var(--muted)]">{c.description}</p>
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
        title={`Remove passenger ${deleteTarget?.fullName ?? ""}?`}
        description="Removes the passenger profile from this demo organization."
        confirmLabel="Remove Passenger"
        destructive={true}
        onConfirm={() => {
          if (deleteTarget) {
            deletePassenger(deleteTarget.id);
            toast({ title: "Passenger removed", intent: "info" });
          }
        }}
      />
    </div>
  );
}
