"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Plus, CheckCircle, CalendarDays } from "lucide-react";

interface LeaveType {
  id: string;
  name: string;
  daysAllowed: number;
}

interface LeaveBalance {
  id: string;
  totalDays: number;
  usedDays: number;
  pendingDays: number;
  leaveType: LeaveType;
}

interface LeaveRequest {
  id: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string | null;
  status: string;
  leaveType: LeaveType;
  rejectionReason: string | null;
}

export default function LeavesPage() {
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [showApply, setShowApply] = useState(false);
  const [loading, setLoading] = useState(true);

  // Apply form state
  const [leaveTypeId, setLeaveTypeId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [balRes, reqRes, typeRes] = await Promise.all([
        api.get("/leaves/balances"),
        api.get("/leaves/my-requests"),
        api.get("/leaves/types"),
      ]);
      setBalances(balRes.data);
      setRequests(reqRes.data);
      setLeaveTypes(typeRes.data);
      if (typeRes.data.length > 0) setLeaveTypeId(typeRes.data[0].id);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/leaves/apply", {
        leaveTypeId,
        startDate,
        endDate,
        reason: reason || undefined,
      });
      setShowApply(false);
      setStartDate("");
      setEndDate("");
      setReason("");
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to apply");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm("Cancel this leave request?")) return;
    try {
      await api.delete(`/leaves/requests/${id}/cancel`);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to cancel");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "text-emerald-600 bg-emerald-50";
      case "REJECTED":
        return "text-red-600 bg-red-50";
      case "PENDING":
        return "text-amber-600 bg-amber-50";
      case "CANCELLED":
        return "text-gray-600 bg-gray-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Leave Management</h1>
        <div className="flex gap-3">
          <Link
            href="/leaves/calendar"
            className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
          >
            <CalendarDays className="h-4 w-4" />
            Calendar
          </Link>
          <Link
            href="/leaves/approvals"
            className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
          >
            <CheckCircle className="h-4 w-4" />
            Approvals
          </Link>
          <button
            onClick={() => setShowApply(!showApply)}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Apply Leave
          </button>
        </div>
      </div>

      {/* Apply Form */}
      {showApply && (
        <div className="rounded-lg border p-6 mb-8 max-w-lg">
          <h2 className="text-lg font-semibold mb-4">Apply for Leave</h2>
          <form onSubmit={handleApply} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Leave Type</label>
              <select
                value={leaveTypeId}
                onChange={(e) => setLeaveTypeId(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                {leaveTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date *</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End Date *</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Reason</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                rows={3}
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
              <button
                type="button"
                onClick={() => setShowApply(false)}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Balance Cards */}
      <h2 className="text-lg font-semibold mb-4">My Leave Balance</h2>
      {loading ? (
        <div className="text-muted-foreground mb-8">Loading...</div>
      ) : balances.length === 0 ? (
        <div className="text-muted-foreground mb-8">No leave balances configured</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {balances.map((b) => (
            <div key={b.id} className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">{b.leaveType.name}</p>
              <div className="flex items-end gap-2 mt-1">
                <p className="text-2xl font-bold">
                  {b.totalDays - b.usedDays - b.pendingDays}
                </p>
                <p className="text-sm text-muted-foreground mb-1">
                  / {b.totalDays} days left
                </p>
              </div>
              <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                <span>Used: {b.usedDays}</span>
                <span>Pending: {b.pendingDays}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* My Requests */}
      <h2 className="text-lg font-semibold mb-4">My Requests</h2>
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : requests.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No leave requests yet
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Type</th>
                <th className="text-left px-4 py-3 font-medium">Dates</th>
                <th className="text-left px-4 py-3 font-medium">Days</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Reason</th>
                <th className="text-left px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3 font-medium">{r.leaveType.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(r.startDate).toLocaleDateString()} —{" "}
                    {new Date(r.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{r.days}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadge(
                        r.status
                      )}`}
                    >
                      {r.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">
                    {r.reason || "—"}
                    {r.rejectionReason && (
                      <span className="block text-xs text-red-500">
                        Rejected: {r.rejectionReason}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {r.status === "PENDING" && (
                      <button
                        onClick={() => handleCancel(r.id)}
                        className="text-xs text-muted-foreground hover:text-destructive transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
