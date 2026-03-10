import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const endpointId = searchParams.get("endpointId");

  if (!endpointId) {
    return NextResponse.json({ error: "Endpoint ID required" }, { status: 400 });
  }

  const metrics = store.getMetrics(endpointId);
  return NextResponse.json(metrics);
}
