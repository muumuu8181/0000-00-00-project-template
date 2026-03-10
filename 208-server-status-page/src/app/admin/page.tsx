import { getSystemStatus } from "@/lib/actions";
import { AdminClient } from "./AdminClient";

export default async function AdminPage() {
  const { components } = await getSystemStatus();

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      <AdminClient components={components} />
    </div>
  );
}
