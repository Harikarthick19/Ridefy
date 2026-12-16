"use client";

import * as React from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import { VEHICLE_CATEGORY_RATES } from "@/features/demo/seed-data";
import type { VehicleCategory, VehicleRecord } from "@/features/demo/types";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useToast } from "@/components/shared/toast";

export default function CompanyVehiclesPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { toast } = useToast();

  const vehicles = useDemoStore((s) => s.vehicles);
  const drivers = useDemoStore((s) => s.drivers);
  const addVehicle = useDemoStore((s) => s.addVehicle);
  const updateVehicle = useDemoStore((s) => s.updateVehicle);
  const updateDriver = useDemoStore((s) => s.updateDriver);
  const deleteVehicle = useDemoStore((s) => s.deleteVehicle);

  const tenantVehicles = vehicles.filter((v) => v.tenantSlug === tenantSlug);
  const tenantDrivers = drivers.filter((d) => d.tenantSlug === tenantSlug);

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<VehicleRecord | null>(null);
  const [makeModel, setMakeModel] = React.useState("");
  const [registrationPlate, setRegistrationPlate] = React.useState("");
  const [category, setCategory] = React.useState<VehicleCategory>("Ridefy XL");
  const [assignedDriverId, setAssignedDriverId] = React.useState("");
  const [deleteTarget, setDeleteTarget] = React.useState<VehicleRecord | null>(null);

  const openAddDrawer = () => {
    setEditing(null);
    setMakeModel("");
    setRegistrationPlate("");
    setCategory("Ridefy XL");
    setAssignedDriverId("");
    setDrawerOpen(true);
  };

  const openEditDrawer = (veh: VehicleRecord) => {
    setEditing(veh);
    setMakeModel(veh.makeModel);
    setRegistrationPlate(veh.registrationPlate);
    setCategory(veh.category);
    setAssignedDriverId(veh.assignedDriverId ?? "");
    setDrawerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const plate = (registrationPlate.trim() || "CA-8EV-1234").toUpperCase();
    const model = makeModel.trim() || "Corporate Fleet Vehicle";
    const rate =
      VEHICLE_CATEGORY_RATES.find((r) => r.category === category) ?? VEHICLE_CATEGORY_RATES[0]!;

    if (editing) {
      updateVehicle(editing.id, {
        makeModel: model,
        registrationPlate: plate,
        category,
        capacity: rate.capacity,
        photoUrl: rate.photoUrl,
        assignedDriverId: assignedDriverId || null,
      });
      if (assignedDriverId) {
        updateDriver(assignedDriverId, { assignedVehicleId: editing.id });
      }
      toast({ title: `${model} updated`, intent: "success" });
    } else {
      const created = addVehicle({
        tenantSlug,
        makeModel: model,
        registrationPlate: plate,
        year: 2025,
        category,
        color: "Graphite",
        capacity: rate.capacity,
        photoUrl: rate.photoUrl,
        assignedDriverId: assignedDriverId || null,
        availability: "available",
        maintenanceStatus: "ok",
        odometerKm: 1200,
      });
      if (assignedDriverId) {
        updateDriver(assignedDriverId, { assignedVehicleId: created.id });
      }
      toast({ title: `${model} is now live on your rider site`, intent: "success" });
    }
    setDrawerOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[var(--muted)]">
          Vehicles riders can book from {tenantSlug} ({tenantVehicles.filter((v) => v.availability !== "maintenance").length} of {tenantVehicles.length} online)
        </p>
        <Button onClick={openAddDrawer}>
          <Plus className="h-4 w-4" />
          Add vehicle
        </Button>
      </div>

      {/* Ridefy Fleet Card Grid (.cards / .vc / .np) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tenantVehicles.map((v) => {
          const drv = tenantDrivers.find((d) => d.id === v.assignedDriverId);
          const isOnline = v.availability !== "maintenance";
          return (
            <div
              key={v.id}
              className="rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 transition-shadow hover:shadow-[0_10px_28px_rgba(19,33,28,0.08)]"
            >
              <div className="flex items-center justify-between">
                <Image
                  src={v.photoUrl}
                  alt={v.makeModel}
                  width={70}
                  height={40}
                  className="h-10 w-[70px] rounded-[8px] object-contain"
                />
                <Switch
                  checked={isOnline}
                  aria-label={`Toggle ${v.makeModel} online status`}
                  onCheckedChange={(checked) => {
                    updateVehicle(v.id, {
                      availability: checked ? "available" : "maintenance",
                      maintenanceStatus: checked ? "ok" : "in_service",
                    });
                    toast({
                      title: `${v.makeModel} ${checked ? "online" : "in maintenance"}`,
                      intent: "info",
                    });
                  }}
                />
              </div>

              <div className="my-3.5 inline-block rounded-[8px] border-2 border-[#13211c] bg-[#f3efe2] px-3.5 py-1 font-mono text-[15px] font-extrabold tracking-[2.5px] text-[#13211c]">
                {v.registrationPlate}
              </div>

              <div>
                <p className="text-[15px] font-semibold text-[var(--ink)]">{v.makeModel}</p>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  {v.category} / {v.capacity} seats / {drv ? `Driver: ${drv.fullName}` : "Unassigned"}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-[var(--line)] pt-3">
                <Button size="sm" variant="ghost" onClick={() => openEditDrawer(v)}>
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-[#b42318]"
                  onClick={() => setDeleteTarget(v)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ridefy Slide-in Right Drawer (.drawer) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[90] flex justify-end" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 flex h-full w-full max-w-[420px] flex-col overflow-y-auto bg-[var(--card)] p-7 shadow-[-20px_0_60px_rgba(0,0,0,0.25)]">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-[28px] font-medium leading-none">
                {editing ? "Edit vehicle" : "Add vehicle"}
              </h3>
              <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(false)}>
                Close
              </Button>
            </div>

            <div className="my-5 text-center">
              <div className="inline-block rounded-[8px] border-2 border-[#13211c] bg-[#f3efe2] px-4 py-1.5 font-mono text-base font-extrabold tracking-[3px] text-[#13211c]">
                {(registrationPlate || "CA-8EV-1234").toUpperCase()}
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="dw-cat">Category</Label>
                <Select
                  id="dw-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VehicleCategory)}
                >
                  {VEHICLE_CATEGORY_RATES.map((r) => (
                    <option key={r.category} value={r.category}>
                      {r.category}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dw-model">Make and model</Label>
                <Input
                  id="dw-model"
                  value={makeModel}
                  onChange={(e) => setMakeModel(e.target.value)}
                  placeholder="Toyota Innova / Tesla Model Y"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dw-plate">Registration number</Label>
                <Input
                  id="dw-plate"
                  value={registrationPlate}
                  onChange={(e) => setRegistrationPlate(e.target.value)}
                  placeholder="CA-8EV-1234"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dw-drv">Driver</Label>
                <Select
                  id="dw-drv"
                  value={assignedDriverId}
                  onChange={(e) => setAssignedDriverId(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {tenantDrivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName}
                    </option>
                  ))}
                </Select>
              </div>

              <Button type="submit" size="lg" className="mt-4 w-full">
                {editing ? "Save vehicle" : "Add to my fleet"}
              </Button>
            </form>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={() => setDeleteTarget(null)}
        title={`Delete vehicle ${deleteTarget?.registrationPlate ?? ""}?`}
        description="Removes this vehicle from your demo fleet."
        confirmLabel="Delete Vehicle"
        destructive={true}
        onConfirm={() => {
          if (deleteTarget) {
            deleteVehicle(deleteTarget.id);
            toast({ title: "Vehicle removed", intent: "info" });
          }
        }}
      />
    </div>
  );
}
