import { Suspense } from "react";
import EmployeeDirectory from "./employee-directory";

export default function EmployeesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Loading...</div>}>
      <EmployeeDirectory />
    </Suspense>
  );
}
