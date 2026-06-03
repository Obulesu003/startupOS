"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { FileText } from "lucide-react";

interface AttendanceRecord {
  id: string;
  date: string;
  clockIn: string | null;
  clockOut: string | null;
  status: string;
  workHours: number | null;
  notes: string | null;
}

interface TodayRecord {
  id: string;
  clockIn: string | null;
  clockOut: string | null;
  status: string;
  workHours: number | null;
}

export default function AttendancePage() {
  const [today, setToday] = useState<TodayRecord | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

  useEffect(() => {
    loadData();
  }, [month]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [todayRes, recordsRes] = await Promise.all([
        api.get("/attendance/my-today"),
        api.get(`/attendance/my-records?month=${month.split("-")[1]}&year=${month.split("-")[0]}`),
      ]);
      setToday(todayRes.data);
      setRecords(recordsRes.data);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    setActionLoading(true);
    try {
      await api.post("/attendance/clock-in");
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to clock in");
    } finally {
      setActionLoading(false);
    }
  };

  const handleClockOut = async () => {
    setActionLoading(true);
    try {
      await api.post("/attendance/clock-out");
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to clock out");
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PRESENT":
        return "text-emerald-600 bg-emerald-50";
      case "LATE":
        return "text-amber-600 bg-amber-50";
      case "HALF_DAY":
        return "text-orange-600 bg-orange-50";
      case "ABSENT":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Attendance</h1>
        <Link
          href="/attendance/report"
          className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
        >
          <FileText className="h-4 w-4" />
          Monthly Report
        </Link>
      </div>

      {/* Clock In/Out Card */}
      <div className="rounded-lg border p-6 mb-8 max-w-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-muted-foreground">Today</p>
            <p className="text-lg font-semibold">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          {today && (
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(
                today.status
              )}`}
            >
              {today.status.toLowerCase().replace("_", " ")}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="rounded-md bg-muted p-3">
            <p className="text-xs text-muted-foreground">Clock In</p>
            <p className="text-lg font-semibold">
              {today?.clockIn
                ? new Date(today.clockIn).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "—"}
            </p>
          </div>
          <div className="rounded-md bg-muted p-3">
            <p className="text-xs text-muted-foreground">Clock Out</p>
            <p className="text-lg font-semibold">
              {today?.clockOut
                ? new Date(today.clockOut).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "—"}
            </p>
          </div>
        </div>

        {today?.workHours !== null && today?.workHours !== undefined && (
          <p className="text-sm text-muted-foreground mb-4">
            Worked: <strong>{today.workHours} hours</strong>
          </p>
        )}

        <div className="flex gap-3">
          {!today?.clockIn ? (
            <button
              onClick={handleClockIn}
              disabled={actionLoading}
              className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {actionLoading ? "Processing..." : "Clock In"}
            </button>
          ) : !today?.clockOut ? (
            <button
              onClick={handleClockOut}
              disabled={actionLoading}
              className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {actionLoading ? "Processing..." : "Clock Out"}
            </button>
          ) : (
            <div className="flex-1 rounded-md bg-muted px-4 py-2 text-sm font-medium text-center text-muted-foreground">
              Day Complete
            </div>
          )}
        </div>
      </div>

      {/* History */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">My History</h2>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="rounded-md border bg-background px-3 py-1 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : records.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No records for this month
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Date</th>
                <th className="text-left px-4 py-3 font-medium">Clock In</th>
                <th className="text-left px-4 py-3 font-medium">Clock Out</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3">
                    {new Date(r.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {r.clockIn
                      ? new Date(r.clockIn).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {r.clockOut
                      ? new Date(r.clockOut).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(
                        r.status
                      )}`}
                    >
                      {r.status.toLowerCase().replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {r.workHours !== null ? `${r.workHours}h` : "—"}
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
