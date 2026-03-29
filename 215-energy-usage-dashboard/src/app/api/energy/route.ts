import { NextRequest, NextResponse } from "next/server";
import { MOCK_ALERTS, MOCK_DAILY_DATA, MOCK_DEVICES, MOCK_MONTHLY_DATA, MOCK_WEEKLY_DATA } from "@/lib/constants";
import { ViewMode } from "@/lib/types";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const view = (searchParams.get("view") as ViewMode) || "daily";

  let usageData;
  switch (view) {
    case "weekly":
      usageData = MOCK_WEEKLY_DATA;
      break;
    case "monthly":
      usageData = MOCK_MONTHLY_DATA;
      break;
    case "daily":
    default:
      usageData = MOCK_DAILY_DATA;
      break;
  }

  // Calculate totals
  const totalUsage = usageData.reduce((acc, curr) => acc + curr.usage, 0);
  const totalCost = usageData.reduce((acc, curr) => acc + curr.cost, 0);

  return NextResponse.json({
    usageData,
    summary: {
      totalUsage,
      totalCost,
    },
    devices: MOCK_DEVICES,
    alerts: MOCK_ALERTS,
  });
}
