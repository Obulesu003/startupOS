"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function DashboardPage() {
  const [health, setHealth] = useState<{ status: string; timestamp: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get("/health")
      .then((res) => setHealth(res.data))
      .catch(() => setError("API is not reachable"));
  }, []);

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-6">Founder Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-1">
            API Status
          </h2>
          {error ? (
            <p className="text-destructive font-semibold">{error}</p>
          ) : health ? (
            <div>
              <p className="text-2xl font-bold text-emerald-600 capitalize">
                {health.status}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Last checked: {new Date(health.timestamp).toLocaleTimeString()}
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground">Checking...</p>
          )}
        </div>

        <div className="rounded-lg border p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-1">
            Total Employees
          </h2>
          <p className="text-2xl font-bold">—</p>
        </div>

        <div className="rounded-lg border p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-1">
            Active Projects
          </h2>
          <p className="text-2xl font-bold">—</p>
        </div>
      </div>
    </main>
  );
}
