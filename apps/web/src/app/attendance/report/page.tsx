"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { ArrowLeft } from "lucide-react";

interface Summary {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    employeeId?: string;
  };
  present: number;
  absent: number;
  late: number;
  halfDay: number;
  totalWorkHours: number;
  daysWorked: number;
  avgWorkHours: number;
}

interface ReportData {
  period: string;
  workingDays: number;
  employeeCount: number;
  summaries: Summary[];
}

export default function AttendanceReportPage() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [employees, setEmployees] = useState<{ id: string; firstName: string; lastName: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [userId, setUserId] = useState("");

  useEffect(() => {
    loadEmployees();
    loadReport();
  }, []);

  const loadEmployees = async () => {
    try {
      const res = await api.get("/employees");
      setEmployees(res.data);
    } catch {
      // handle error
    }
  };

  const loadReport = async () => {
    setLoading(true);
    try {
      const [y, m] = month.split("-");
      const params = new URLSearchParams();
      params.set("month", m);
      params.set("year", y);
      if (userId) params.set("userId", userId);

      const res = await api.get(`/attendance/summary?${params.toString()}`);
      setReport(res.data);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <Link
        href="/attendance"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Attendance
      </Link>

      <h1 className="text-3xl font-bold mb-6">Monthly Attendance Report</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-8">
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <select
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Employees</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.firstName} {e.lastName}
            </option>
          ))}
        </select>
        <button
          onClick={loadReport}
          disabled={loading}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {loading ? "Loading..." : "Generate Report"}
        </button>
      </div>

      {/* Summary Cards */}
      {report && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Working Days</p>
            <p className="text-2xl font-bold">{report.workingDays}</p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Employees</p>
            <p className="text-2xl font-bold">{report.employeeCount}</p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Total Present</p>
            <p className="text-2xl font-bold text-emerald-600">
              {report.summaries.reduce((a, s) => a + s.present, 0)}
            </p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Total Absent</p>
            <p className="text-2xl font-bold text-red-600">
              {report.summaries.reduce((a, s) => a + s.absent, 0)}
            </p>
          </div>
        </div>
      )}

      {/* Table */}
      {report && report.summaries.length > 0 && (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Employee</th>
                <th className="text-center px-4 py-3 font-medium">Present</th>
                <th className="text-center px-4 py-3 font-medium">Late</th>
                <th className="text-center px-4 py-3 font-medium">Half Day</th>
                <th className="text-center px-4 py-3 font-medium">Absent</th>
                <th className="text-center px-4 py-3 font-medium">Days Worked</th>
                <th className="text-center px-4 py-3 font-medium">Avg Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {report.summaries.map((s) => (
                <tr key={s.user.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium">
                      {s.user.firstName} {s.user.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {s.user.employeeId || s.user.email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium text-emerald-600 bg-emerald-50">
                      {s.present}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium text-amber-600 bg-amber-50">
                      {s.late}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium text-orange-600 bg-orange-50">
                      {s.halfDay}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium text-red-600 bg-red-50">
                      {s.absent}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center font-medium">
                    {s.daysWorked}
                  </td>
                  <td className="px-4 py-3 text-center font-medium">
                    {s.avgWorkHours}h
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {report && report.summaries.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No attendance data for this period
        </div>
      )}
    </div>
  );
}
