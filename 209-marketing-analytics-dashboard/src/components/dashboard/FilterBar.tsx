"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function FilterBar() {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end">
      <div className="grid gap-2">
        <label htmlFor="from" className="text-sm font-medium">From</label>
        <Input type="date" id="from" defaultValue="2024-01-01" />
      </div>
      <div className="grid gap-2">
        <label htmlFor="to" className="text-sm font-medium">To</label>
        <Input type="date" id="to" defaultValue="2024-01-07" />
      </div>
      <Button>Apply Filter</Button>
    </div>
  );
}
