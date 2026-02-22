"use client";

import { useState } from "react";
import { updateComponentStatus, createIncident } from "@/lib/actions";
import { Component } from "@prisma/client";

interface AdminClientProps {
  components: Component[];
}

export function AdminClient({ components }: AdminClientProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleStatusUpdate = async (id: string, status: string) => {
    setLoading(true);
    const res = await updateComponentStatus(id, status);
    setLoading(false);
    if (res.success) {
      setMessage(`Updated component status to ${status}`);
    } else {
      setMessage("Failed to update status");
    }
  };

  return (
    <div className="space-y-12">
      <section>
        <h2 className="text-xl font-bold mb-4">Manage Components</h2>
        <div className="space-y-4">
          {components.map((component) => (
            <div key={component.id} className="border p-4 rounded-lg flex justify-between items-center bg-white dark:bg-gray-800">
              <span className="font-semibold">{component.name}</span>
              <div className="flex gap-2">
                {["OPERATIONAL", "DEGRADED", "OUTAGE", "MAINTENANCE"].map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusUpdate(component.id, status)}
                    disabled={loading}
                    className={`px-3 py-1 rounded text-xs font-medium border ${
                      component.status === status
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Create Incident</h2>
        <form
          action={async (formData) => {
            const res = await createIncident(formData);
            if (res.success) {
              setMessage("Incident created successfully");
            } else {
              setMessage("Failed to create incident");
            }
          }}
          className="space-y-4 max-w-lg border p-6 rounded-lg bg-white dark:bg-gray-800"
        >
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              name="title"
              type="text"
              required
              className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select
              name="status"
              className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="INVESTIGATING">Investigating</option>
              <option value="IDENTIFIED">Identified</option>
              <option value="MONITORING">Monitoring</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Initial Message</label>
            <textarea
              name="message"
              required
              rows={3}
              className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            ></textarea>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 w-full"
          >
            Create Incident
          </button>
        </form>
      </section>

      {message && (
        <div className="fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded shadow-lg">
          {message}
        </div>
      )}
    </div>
  );
}
