import { LayoutDashboard } from "lucide-react";

export function DashboardHeader() {
  return (
    <header className="flex items-center space-x-4 border-b pb-4 mb-6">
      <LayoutDashboard className="h-8 w-8 text-blue-600" />
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">
        Team Performance Dashboard
      </h1>
    </header>
  );
}
