"use client";

import * as React from "react";
import { MessageSquareWarning, Plus } from "lucide-react";
import { useDemoStore } from "@/features/demo/demo-store";
import type { ComplaintRecord } from "@/features/demo/types";
import { useSessionStore } from "@/stores/session-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/shared/toast";

export default function PassengerComplaintsPage() {
  const { toast } = useToast();
  const session = useSessionStore((s) => s.session);
  const complaints = useDemoStore((s) => s.complaints);
  const bookings = useDemoStore((s) => s.bookings);
  const createComplaint = useDemoStore((s) => s.createComplaint);

  const tenantSlug = session?.activeTenantSlug ?? "ravi-cabs";
  const tenantBookings = bookings.filter((b) => b.tenantSlug === tenantSlug);
  const myComplaints = complaints.filter((c) => c.tenantSlug === tenantSlug);

  const [open, setOpen] = React.useState(false);
  const [bookingCode, setBookingCode] = React.useState(tenantBookings[0]?.code ?? "CM-5101");
  const [category, setCategory] = React.useState<ComplaintRecord["category"]>("Delay");
  const [priority, setPriority] = React.useState<ComplaintRecord["priority"]>("medium");
  const [subject, setSubject] = React.useState("");
  const [description, setDescription] = React.useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      toast({ title: "Complete all fields", intent: "warning" });
      return;
    }
    createComplaint({
      tenantSlug,
      bookingCode,
      reporterName: session?.user.fullName ?? "Priya Kapoor",
      reporterRole: "passenger",
      category,
      priority,
      subject: subject.trim(),
      description: description.trim(),
    });
    setSubject("");
    setDescription("");
    setOpen(false);
    toast({
      title: "Complaint registered",
      description: `Ticket linked to ${bookingCode} submitted to fleet ops.`,
      intent: "success",
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Ride Complaints &amp; Support
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Report pickup delays, routing concerns, or billing discrepancies.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          New Complaint
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {myComplaints.length === 0 ? (
          <Card className="p-10 text-center text-sm text-[var(--muted)]">
            No complaints filed in this workspace.
          </Card>
        ) : (
          myComplaints.map((item) => (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquareWarning className="h-4 w-4 text-[#9a5b13]" />
                    <CardTitle>{item.subject}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={item.priority.toUpperCase()}
                      intent={item.priority === "high" ? "danger" : "neutral"}
                      showDot={false}
                    />
                    <StatusBadge
                      label={item.status}
                      intent={item.status === "resolved" ? "success" : "warning"}
                    />
                  </div>
                </div>
                <CardDescription>
                  Booking <span className="font-mono font-medium">{item.bookingCode}</span> · Category:{" "}
                  {item.category} · Assigned to {item.assignedTo}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-[#4B5059]">
                <p>{item.description}</p>
                {item.resolutionNote && (
                  <div className="rounded-[8px] bg-[var(--soft)] px-3 py-2 text-[var(--acc)]">
                    Resolution: {item.resolutionNote}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Register Ride Complaint</DialogTitle>
            <DialogDescription>
              Submitted directly to your organization&apos;s fleet admin &amp; dispatch desk.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cmp-booking">Booking Reference</Label>
                <Select
                  id="cmp-booking"
                  value={bookingCode}
                  onChange={(e) => setBookingCode(e.target.value)}
                >
                  {tenantBookings.map((b) => (
                    <option key={b.id} value={b.code}>
                      {b.code} — {b.pickup.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cmp-cat">Category</Label>
                <Select
                  id="cmp-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ComplaintRecord["category"])}
                >
                  <option value="Delay">Delay</option>
                  <option value="Route">Route</option>
                  <option value="Vehicle Condition">Vehicle Condition</option>
                  <option value="Billing">Billing</option>
                  <option value="Driver Conduct">Driver Conduct</option>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cmp-prio">Priority</Label>
              <Select
                id="cmp-prio"
                value={priority}
                onChange={(e) => setPriority(e.target.value as ComplaintRecord["priority"])}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cmp-sub">Subject</Label>
              <Input
                id="cmp-sub"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of the issue"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cmp-desc">Description</Label>
              <Textarea
                id="cmp-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide time, pickup point, or details..."
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit Complaint</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
