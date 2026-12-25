import fs from "node:fs";
import path from "node:path";

export function GET() {
  const file = path.join(process.cwd(), "content", "zk0bot.sh");
  const body = fs.readFileSync(file);
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
