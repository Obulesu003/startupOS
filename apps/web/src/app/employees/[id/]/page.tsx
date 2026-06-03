"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { ArrowLeft, UserCircle, Pencil } from "lucide-react";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  avatarUrl?: string;
  employeeId?: string;
  phone?: string;
  dateOfBirth?: string;
  joiningDate?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  department?: { id: string; name: string };
  designation?: { id: string; name: string };
  manager?: { id: string; firstName: string; lastName: string; email: string };
  reports: { id: string; firstName: string; lastName: string; email: string }[];
  createdAt: string;
}

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Employee>>({});

  useEffect(() => {
    loadEmployee();
  }, [id]);

  const loadEmployee = async () => {
    try {
      const res = await api.get(`/employees/${id}`);
      setEmployee(res.data);
      setFormData(res.data);
    } catch {
      router.push("/employees");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const res = await api.put(`/employees/${id}`, formData);
      setEmployee(res.data);
      setIsEditing(false);
    } catch {
      alert("Failed to update employee");
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!employee) return null;

  const InfoRow = ({
    label,
    value,
    editable = false,
    name,
    type = "text",
  }: {
    label: string;
    value?: string | null;
    editable?: boolean;
    name?: keyof Employee;
    type?: string;
  }) => (
    <div className="py-3 border-b last:border-0">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      {isEditing && editable && name ? (
        <input
          type={type}
          value={(formData[name] as string) || ""}
          onChange={(e) =>
            setFormData({ ...formData, [name]: e.target.value })
          }
          className="w-full rounded-md border bg-background px-3 py-1 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      ) : (
        <p className="text-sm font-medium">{value || "—"}</p>
      )}
    </div>
  );

  return (
    <div className="p-8 max-w-4xl">
      <Link
        href="/employees"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Directory
      </Link>

      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          {employee.avatarUrl ? (
            <img
              src={employee.avatarUrl}
              alt=""
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <UserCircle className="h-10 w-10 text-muted-foreground" />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold">
              {employee.firstName} {employee.lastName}
            </h1>
            <p className="text-muted-foreground">
              {employee.designation?.name || "No designation"} •{" "}
              {employee.department?.name || "No department"}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setFormData(employee);
                }}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Save
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
          <InfoRow label="Employee ID" value={employee.employeeId} />
          <InfoRow label="Email" value={employee.email} />
          <InfoRow label="Phone" value={employee.phone} editable name="phone" />
          <InfoRow label="Role" value={employee.role} />
          <InfoRow
            label="Date of Birth"
            value={
              employee.dateOfBirth
                ? new Date(employee.dateOfBirth).toLocaleDateString()
                : null
            }
          />
          <InfoRow
            label="Joining Date"
            value={
              employee.joiningDate
                ? new Date(employee.joiningDate).toLocaleDateString()
                : null
            }
          />
        </div>

        <div className="rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">Address</h2>
          <InfoRow label="Street" value={employee.address} editable name="address" />
          <InfoRow label="City" value={employee.city} editable name="city" />
          <InfoRow label="State" value={employee.state} editable name="state" />
          <InfoRow label="Country" value={employee.country} editable name="country" />
          <InfoRow label="ZIP Code" value={employee.zipCode} editable name="zipCode" />
        </div>

        <div className="rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">Organization</h2>
          <InfoRow label="Department" value={employee.department?.name} />
          <InfoRow label="Designation" value={employee.designation?.name} />
          <InfoRow
            label="Manager"
            value={
              employee.manager
                ? `${employee.manager.firstName} ${employee.manager.lastName}`
                : null
            }
          />
          <InfoRow
            label="Direct Reports"
            value={`${employee.reports.length} employee${
              employee.reports.length !== 1 ? "s" : ""
            }`}
          />
          {employee.reports.length > 0 && (
            <div className="mt-2 space-y-1">
              {employee.reports.map((r) => (
                <Link
                  key={r.id}
                  href={`/employees/${r.id}`}
                  className="block text-sm text-muted-foreground hover:text-foreground"
                >
                  {r.firstName} {r.lastName}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
