"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, Search, Package, UserCircle, RotateCcw } from "lucide-react";

interface Asset {
  id: string;
  name: string;
  type: string;
  serialNumber: string | null;
  model: string | null;
  status: string;
  assignments: {
    user: { id: string; firstName: string; lastName: string; email: string };
  }[];
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
}

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [assetTypes, setAssetTypes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Add asset modal
  const [showAdd, setShowAdd] = useState(false);
  const [newAsset, setNewAsset] = useState({
    name: "",
    type: "",
    serialNumber: "",
    model: "",
    purchaseDate: "",
    warrantyExpiry: "",
  });

  // Assign modal
  const [assignAssetId, setAssignAssetId] = useState<string | null>(null);
  const [assignUserId, setAssignUserId] = useState("");
  const [assignNotes, setAssignNotes] = useState("");

  // Return modal
  const [returnAssetId, setReturnAssetId] = useState<string | null>(null);
  const [returnCondition, setReturnCondition] = useState("Good");
  const [returnNotes, setReturnNotes] = useState("");

  useEffect(() => {
    loadData();
  }, [search, typeFilter, statusFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (typeFilter) params.set("type", typeFilter);
      if (statusFilter) params.set("status", statusFilter);

      const [assetRes, empRes, typeRes] = await Promise.all([
        api.get(`/assets?${params.toString()}`),
        api.get("/employees"),
        api.get("/assets/types"),
      ]);
      setAssets(assetRes.data);
      setEmployees(empRes.data);
      setAssetTypes(typeRes.data);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/assets", newAsset);
      setShowAdd(false);
      setNewAsset({ name: "", type: "", serialNumber: "", model: "", purchaseDate: "", warrantyExpiry: "" });
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create asset");
    }
  };

  const handleAssign = async () => {
    if (!assignAssetId || !assignUserId) return;
    try {
      await api.post(`/assets/${assignAssetId}/assign`, {
        userId: assignUserId,
        notes: assignNotes || undefined,
      });
      setAssignAssetId(null);
      setAssignUserId("");
      setAssignNotes("");
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to assign asset");
    }
  };

  const handleReturn = async () => {
    if (!returnAssetId) return;
    try {
      await api.post(`/assets/${returnAssetId}/return`, {
        condition: returnCondition,
        notes: returnNotes || undefined,
      });
      setReturnAssetId(null);
      setReturnCondition("Good");
      setReturnNotes("");
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to return asset");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this asset?")) return;
    try {
      await api.delete(`/assets/${id}`);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "AVAILABLE":
        return "text-emerald-600 bg-emerald-50";
      case "ASSIGNED":
        return "text-blue-600 bg-blue-50";
      case "DAMAGED":
        return "text-orange-600 bg-orange-50";
      case "LOST":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Asset Inventory</h1>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Asset
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search assets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border bg-background pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-md border bg-background px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Types</option>
          {assetTypes.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border bg-background px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="DAMAGED">Damaged</option>
          <option value="LOST">Lost</option>
        </select>
      </div>

      {/* Assets Grid */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : assets.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No assets found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset) => (
            <div key={asset.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                    <Package className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">{asset.name}</h3>
                    <p className="text-xs text-muted-foreground">{asset.type}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(asset.status)}`}>
                  {asset.status}
                </span>
              </div>

              <div className="space-y-1 text-sm text-muted-foreground mb-3">
                {asset.serialNumber && <p>S/N: {asset.serialNumber}</p>}
                {asset.model && <p>Model: {asset.model}</p>}
              </div>

              {asset.assignments.length > 0 && (
                <div className="flex items-center gap-2 mb-3 text-sm">
                  <UserCircle className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Assigned to{" "}
                    <strong>
                      {asset.assignments[0].user.firstName}{" "}
                      {asset.assignments[0].user.lastName}
                    </strong>
                  </span>
                </div>
              )}

              <div className="flex gap-2">
                {asset.status === "AVAILABLE" && (
                  <button
                    onClick={() => setAssignAssetId(asset.id)}
                    className="flex-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    Assign
                  </button>
                )}
                {asset.status === "ASSIGNED" && (
                  <button
                    onClick={() => setReturnAssetId(asset.id)}
                    className="flex-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted transition-colors"
                  >
                    <RotateCcw className="h-3 w-3 inline mr-1" />
                    Return
                  </button>
                )}
                <button
                  onClick={() => handleDelete(asset.id)}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Asset Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg border p-6 w-full max-w-md max-h-[90vh] overflow-auto">
            <h3 className="text-lg font-semibold mb-4">Add Asset</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name *</label>
                <input required value={newAsset.name} onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })} className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Type *</label>
                <input required value={newAsset.type} onChange={(e) => setNewAsset({ ...newAsset, type: e.target.value })} className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Laptop, Monitor, Phone..." />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Serial Number</label>
                <input value={newAsset.serialNumber} onChange={(e) => setNewAsset({ ...newAsset, serialNumber: e.target.value })} className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Model</label>
                <input value={newAsset.model} onChange={(e) => setNewAsset({ ...newAsset, model: e.target.value })} className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Purchase Date</label>
                  <input type="date" value={newAsset.purchaseDate} onChange={(e) => setNewAsset({ ...newAsset, purchaseDate: e.target.value })} className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Warranty Expiry</label>
                  <input type="date" value={newAsset.warrantyExpiry} onChange={(e) => setNewAsset({ ...newAsset, warrantyExpiry: e.target.value })} className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">Create</button>
                <button type="button" onClick={() => setShowAdd(false)} className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {assignAssetId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg border p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold mb-4">Assign Asset</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Employee *</label>
                <select value={assignUserId} onChange={(e) => setAssignUserId(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
                  <option value="">Select Employee</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Notes</label>
                <textarea value={assignNotes} onChange={(e) => setAssignNotes(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" rows={2} />
              </div>
              <div className="flex gap-3">
                <button onClick={handleAssign} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">Assign</button>
                <button onClick={() => { setAssignAssetId(null); setAssignUserId(""); }} className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Return Modal */}
      {returnAssetId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg border p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold mb-4">Return Asset</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Condition *</label>
                <select value={returnCondition} onChange={(e) => setReturnCondition(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
                  <option>Good</option>
                  <option>Fair</option>
                  <option>Damaged</option>
                  <option>Lost</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Notes</label>
                <textarea value={returnNotes} onChange={(e) => setReturnNotes(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" rows={2} />
              </div>
              <div className="flex gap-3">
                <button onClick={handleReturn} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">Return</button>
                <button onClick={() => { setReturnAssetId(null); setReturnCondition("Good"); }} className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
