import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

export type MdPage = {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  html: string;
};

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  if (!raw.startsWith("---")) return { data: {}, body: raw };
  const end = raw.indexOf("\n---", 3);
  if (end < 0) return { data: {}, body: raw };
  const fm = raw.slice(4, end);
  const body = raw.slice(end + 4).replace(/^\n/, "");
  const data: Record<string, string> = {};
  for (const line of fm.split("\n")) {
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }
  return { data, body };
}

const DOC_LINKS: Record<string, string> = {
  "INSTALLATION.html": "/docs/installation/",
  INSTALLATION: "/docs/installation/",
  "ARCHITECTURE.html": "/docs/architecture/",
  ARCHITECTURE: "/docs/architecture/",
  "DATA-BEATS-PARAMETERS.html": "/docs/data-beats-parameters/",
  "DESIGN-PARTNERS.html": "/docs/design-partners/",
  "NODE-OPERATORS.html": "/docs/node-operators/",
  "NODE-OPERATORS": "/docs/node-operators/",
  "ROADMAP.html": "/docs/roadmap/",
  ROADMAP: "/docs/roadmap/",
  "RUNNING.html": "/docs/running/",
  RUNNING: "/docs/running/",
};

export function rewriteDocLinks(md: string): string {
  let out = md;
  for (const [from, to] of Object.entries(DOC_LINKS)) {
    out = out.replaceAll(`/docs/${from}`, to);
    out = out.replaceAll(`](${from})`, `](${to})`);
    out = out.replaceAll(`](${from}.md)`, `](${to})`);
  }
  return out;
}

export function mermaidFencesToDivs(md: string): string {
  return md.replace(/```mermaid\n([\s\S]*?)```/g, "<div class=\"mermaid\">\n$1</div>");
}

export function loadMarkdown(relPath: string): MdPage {
  const file = path.join(process.cwd(), "content", relPath);
  const raw = fs.readFileSync(file, "utf8");
  const { data, body } = parseFrontmatter(raw);
  const html = marked.parse(
    mermaidFencesToDivs(rewriteDocLinks(body)),
    { async: false },
  ) as string;
  return {
    title: data.title || "zk0",
    description: data.description || "",
    canonical: data.canonical_url,
    ogImage: data.og_image,
    html,
  };
}
