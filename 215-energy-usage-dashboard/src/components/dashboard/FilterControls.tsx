"use client"

import { ViewMode } from "@/lib/types";
import { Select, SelectProps } from "@/components/ui/select";

interface FilterControlsProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export function FilterControls({ viewMode, onViewModeChange }: FilterControlsProps) {
  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium">View:</span>
      <Select
        value={viewMode}
        onChange={(e) => onViewModeChange(e.target.value as ViewMode)}
        className="w-[180px]"
      >
        <option value="daily">Daily</option>
        <option value="weekly">Weekly</option>
        <option value="monthly">Monthly</option>
      </Select>
    </div>
  );
}
