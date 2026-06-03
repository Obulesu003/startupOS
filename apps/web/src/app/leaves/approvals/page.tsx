"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";

interface LeaveRequest {
  id: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string | null;
  status: string;
  leaveType: { name: string };
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    employeeId?: string;
  };
}

export default function ApprovalsPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [filter, setFilter] = useState("PENDING");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);

  useEffect(() => {
    loadRequests();
  }, [filter]);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/leaves/requests?status=${filter}`);
      setRequests(res.data);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setActionId(id);
    try {
      await api.put(`/leaves/requests/${id}/approve`, {});
      loadRequests();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to approve");
    } finally {
      setActionId(null);
    }
  };

  const openReject = (id: string) => {
    setActionId(id);
    setRejectReason("");
    setShowRejectModal(true);
  };

  const handleReject = async () => {
    if (!actionId) return;
    try {
      await api.put(`/leaves/requests/${actionId}/reject`, {
        reason: rejectReason || undefined,
      });
      setShowRejectModal(false);
      setActionId(null);
      loadRequests();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to reject");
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
      <Link
        href="/leaves"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Leaves
      </Link>

      <h1 className="text-3xl font-bold mb-6">Leave Approvals</h1>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {["PENDING", "APPROVED", "REJECTED", "CANCELLED"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === s
                ? "bg-primary text-primary-foreground"
                : "border border-border hover:bg-muted"
            }`}
          >
            {s.charAt(0) + s.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : requests.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No {filter.toLowerCase()} requests
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Employee</th>
                <th className="text-left px-4 py-3 font-medium">Type</th>
                <th className="text-left px-4 py-3 font-medium">Dates</th>
                <th className="text-left px-4 py-3 font-medium">Days</th>
                <th className="text-left px-4 py-3 font-medium">Reason</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                {filter === "PENDING" && (
                  <th className="text-left px-4 py-3 font-medium">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium">
                      {r.user.firstName} {r.user.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {r.user.employeeId || r.user.email}
                    </p>
                  </td>
                  <td className="px-4 py-3">{r.leaveType.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(r.startDate).toLocaleDateString()} —{" "}
                    {new Date(r.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{r.days}</td>
                  <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">
                    {r.reason || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadge(
                        r.status
                      )}`}
                    >
                      {r.status.toLowerCase()}
                    </span>
                  </td>
                  {filter === "PENDING" && (
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(r.id)}
                          disabled={actionId === r.id}
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                        >
                          <CheckCircle className="h-3 w-3" />
                          Approve
                        </button>
                        <button
                          onClick={() => openReject(r.id)}
                          disabled={actionId === r.id}
                          className="inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
                        >
                          <XCircle className="h-3 w-3" />
                          Reject
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg border p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold mb-4">Reject Leave Request</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Reason (optional)</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                  rows={3}
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleReject}
                  className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 transition-colors"
                >
                  Reject
                </button>
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setActionId(null);
                  }}
                  className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
