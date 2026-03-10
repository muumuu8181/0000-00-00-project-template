"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AddEndpointForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      url: formData.get("url"),
      method: formData.get("method"),
      thresholds: {
        p50: Number(formData.get("p50")),
        p95: Number(formData.get("p95")),
        p99: Number(formData.get("p99")),
      },
    };

    try {
      const res = await fetch("/api/endpoints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Failed to add endpoint");

      router.refresh();
      // Reset form manually or just reload
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      setError("Failed to create endpoint. Please check your inputs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Endpoint</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Name
              </label>
              <Input id="name" name="name" placeholder="e.g. User API" required />
            </div>
            <div className="space-y-2">
              <label htmlFor="method" className="text-sm font-medium">
                Method
              </label>
              <select
                id="method"
                name="method"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="url" className="text-sm font-medium">
              URL
            </label>
            <Input id="url" name="url" placeholder="https://api.example.com/..." required />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label htmlFor="p50" className="text-sm font-medium">
                p50 Threshold (ms)
              </label>
              <Input type="number" id="p50" name="p50" defaultValue="100" required />
            </div>
            <div className="space-y-2">
              <label htmlFor="p95" className="text-sm font-medium">
                p95 Threshold (ms)
              </label>
              <Input type="number" id="p95" name="p95" defaultValue="300" required />
            </div>
            <div className="space-y-2">
              <label htmlFor="p99" className="text-sm font-medium">
                p99 Threshold (ms)
              </label>
              <Input type="number" id="p99" name="p99" defaultValue="500" required />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Adding..." : "Add Endpoint"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
