"use client";

import { useActionState } from "react";
import { subscribe } from "@/lib/actions";

const initialState = {
  message: "",
  success: false,
};

export function SubscribeForm() {
  const [state, formAction, isPending] = useActionState(subscribe, initialState);

  return (
    <div className="border-t border-gray-200 dark:border-gray-800 pt-8 mt-12">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">Subscribe to Updates</h3>
          <p className="text-sm text-gray-500 max-w-sm">
            Get notified when an incident is created, updated, or resolved.
          </p>
        </div>

        <form action={formAction} className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <input
            type="email"
            name="email"
            placeholder="example@domain.com"
            required
            className="px-4 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium whitespace-nowrap"
          >
            {isPending ? "Subscribing..." : "Subscribe"}
          </button>
        </form>
      </div>
      {state.message && (
        <p className={`mt-4 text-sm text-center md:text-right ${state.success ? "text-green-600" : "text-red-600"}`}>
          {state.message}
        </p>
      )}
    </div>
  );
}
