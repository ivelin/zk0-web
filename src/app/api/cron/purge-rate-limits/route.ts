import { NextResponse } from "next/server";
import { purgeStaleRateLimits } from "@/lib/newsletter";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const deleted = await purgeStaleRateLimits();
  return NextResponse.json({ deleted });
}
