"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, Trash2, Users } from "lucide-react";

interface Designation {
  id: string;
  name: string;
  _count: { users: number };
}

export default function DesignationsPage() {
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDesignations();
  }, []);

  const loadDesignations = async () => {
    try {
      const res = await api.get("/designations");
      setDesignations(res.data);
    } catch {
      // handle error
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setLoading(true);
    try {
      await api.post("/designations", { name: newName.trim() });
      setNewName("");
      loadDesignations();
    } catch {
      alert("Failed to create designation");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this designation?")) return;
    try {
      await api.delete(`/designations/${id}`);
      loadDesignations();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Designations</h1>

      <form onSubmit={handleCreate} className="flex gap-3 mb-8 max-w-md">
        <input
          type="text"
          placeholder="New designation name..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 rounded-md border bg-background px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {designations.map((desig) => (
          <div
            key={desig.id}
            className="rounded-lg border p-4 flex items-center justify-between"
          >
            <div>
              <h3 className="font-medium">{desig.name}</h3>
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <Users className="h-3 w-3" />
                {desig._count.users} employee
                {desig._count.users !== 1 ? "s" : ""}
              </p>
            </div>
            <button
              onClick={() => handleDelete(desig.id)}
              className="p-2 text-muted-foreground hover:text-destructive transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {designations.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No designations yet
        </div>
      )}
    </div>
  );
}
