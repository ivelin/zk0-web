import { NextResponse } from "next/server";
import { confirmToken } from "@/lib/newsletter";

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") || "";
  let token = "";
  if (contentType.includes("application/json")) {
    const body = (await req.json()) as { token?: string };
    token = body.token || "";
  } else {
    const form = await req.formData();
    token = String(form.get("token") || "");
  }
  const ok = await confirmToken(token);
  if (!ok) {
    return NextResponse.json(
      { success: false, error: "Invalid or expired token" },
      { status: 400 },
    );
  }
  return NextResponse.redirect(new URL("/newsletter/confirmed/", req.url), 303);
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Use POST to confirm" },
    { status: 405 },
  );
}
