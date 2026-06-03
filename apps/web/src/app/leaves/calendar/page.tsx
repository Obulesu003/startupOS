"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { ArrowLeft } from "lucide-react";

interface CalendarDay {
  day: number;
  date: string;
  weekday: string;
  isWeekend: boolean;
  leaves: {
    userId: string;
    userName: string;
    avatarUrl?: string;
    leaveType: string;
  }[];
}

export default function LeaveCalendarPage() {
  const [calendar, setCalendar] = useState<CalendarDay[]>([]);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCalendar();
  }, [month]);

  const loadCalendar = async () => {
    setLoading(true);
    try {
      const [y, m] = month.split("-");
      const res = await api.get(`/leaves/calendar?month=${m}&year=${y}`);
      setCalendar(res.data.calendar);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const getLeaveTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      Sick: "bg-red-100 text-red-700",
      Casual: "bg-blue-100 text-blue-700",
      Paid: "bg-emerald-100 text-emerald-700",
      Unpaid: "bg-gray-100 text-gray-700",
    };
    return colors[type] || "bg-purple-100 text-purple-700";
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

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Team Leave Calendar</h1>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : (
        <div className="grid grid-cols-7 gap-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div
              key={d}
              className="text-center text-sm font-medium text-muted-foreground py-2"
            >
              {d}
            </div>
          ))}
          {calendar.map((day) => (
            <div
              key={day.day}
              className={`min-h-[100px] rounded-lg border p-2 ${
                day.isWeekend ? "bg-muted/30" : "bg-background"
              }`}
            >
              <p
                className={`text-sm font-medium ${
                  day.isWeekend ? "text-muted-foreground" : ""
                }`}
              >
                {day.day}
              </p>
              <div className="mt-1 space-y-1">
                {day.leaves.map((leave, idx) => (
                  <div
                    key={idx}
                    className={`text-xs px-1.5 py-0.5 rounded truncate ${getLeaveTypeColor(
                      leave.leaveType
                    )}`}
                    title={`${leave.userName} — ${leave.leaveType}`}
                  >
                    {leave.userName.split(" ")[0]}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
