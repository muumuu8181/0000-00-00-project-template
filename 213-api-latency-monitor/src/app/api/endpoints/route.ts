import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET() {
  return NextResponse.json(store.getEndpoints());
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.url || !body.method || !body.thresholds) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const newEndpoint = store.addEndpoint(body);
    return NextResponse.json(newEndpoint, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
