import { NextResponse } from "next/server";
import { subscribe } from "@/lib/newsletter";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export async function POST(req: Request) {
  let body: { email?: string; website?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON" },
      { status: 400 },
    );
  }
  const result = await subscribe(body.email || "", body.website, clientIp(req));
  if ("error" in result) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: result.status },
    );
  }
  return NextResponse.json({ success: true, pending: true });
}
