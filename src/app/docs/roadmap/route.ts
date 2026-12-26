import fs from "node:fs";
import path from "node:path";

export function GET() {
  const html = fs.readFileSync(
    path.join(process.cwd(), "content", "docs", "roadmap.html"),
    "utf8",
  );
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
