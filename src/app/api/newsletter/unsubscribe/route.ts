import { NextResponse } from "next/server";
import { unsubscribeToken } from "@/lib/newsletter";

async function readToken(req: Request): Promise<string> {
  const url = new URL(req.url);
  const fromQuery = url.searchParams.get("token") || "";
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = (await req.json().catch(() => ({}))) as { token?: string };
    return body.token || fromQuery;
  }
  if (
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  ) {
    try {
      const form = await req.formData();
      return String(form.get("token") || fromQuery);
    } catch {
      return fromQuery;
    }
  }
  return fromQuery;
}

export async function POST(req: Request) {
  const token = await readToken(req);
  const ok = await unsubscribeToken(token);
  if (!ok) {
    return NextResponse.json(
      { success: false, error: "Invalid token" },
      { status: 400 },
    );
  }
  const accept = req.headers.get("accept") || "";
  if (accept.includes("text/html")) {
    return NextResponse.redirect(
      new URL("/newsletter/unsubscribed/", req.url),
      303,
    );
  }
  return NextResponse.json({ success: true, unsubscribed: true });
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Use POST to unsubscribe" },
    { status: 405 },
  );
}
