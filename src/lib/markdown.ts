import fs from "node:fs";
import path from "node:path";
import { marked, Renderer } from "marked";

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

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function mermaidFencesToDivs(md: string): string {
  return md.replace(
    /```mermaid\n([\s\S]*?)```/g,
    (_match, src: string) => `<div class="mermaid">\n${escapeHtml(src)}</div>`,
  );
}

const mermaidRenderer = new Renderer();
const defaultCode = mermaidRenderer.code.bind(mermaidRenderer);
mermaidRenderer.code = (token) => {
  if ((token.lang || "").trim() === "mermaid") {
    return `<div class="mermaid">\n${escapeHtml(token.text)}\n</div>\n`;
  }
  return defaultCode(token);
};

/** Parse markdown without letting marked treat mermaid `style` lines as indented code. */
export function renderMarkdownContent(md: string): string {
  const slots: { kind: "html" | "fence"; src: string }[] = [];
  const placeholder = (kind: "html" | "fence", src: string) => {
    const id = slots.length;
    slots.push({ kind, src });
    return `\n\nZK0MERMAIDPLACEHOLDER${id}\n\n`;
  };
  let masked = rewriteDocLinks(md).replace(
    /<div class="mermaid">([\s\S]*?)<\/div>/g,
    (_match, src: string) => placeholder("html", src),
  );
  masked = masked.replace(/```mermaid\n([\s\S]*?)```/g, (_match, src: string) =>
    placeholder("fence", src),
  );
  let html = marked.parse(masked, {
    async: false,
    renderer: mermaidRenderer,
  }) as string;
  html = html.replace(/ZK0MERMAIDPLACEHOLDER(\d+)/g, (_match, id: string) => {
    const slot = slots[Number(id)]!;
    const inner =
      slot.kind === "fence" ? escapeHtml(slot.src) : slot.src;
    return `<div class="mermaid">\n${inner}\n</div>`;
  });
  return html;
}

export function loadMarkdown(relPath: string): MdPage {
  const file = path.join(process.cwd(), "content", relPath);
  const raw = fs.readFileSync(file, "utf8");
  const { data, body } = parseFrontmatter(raw);
  const html = renderMarkdownContent(body);
  return {
    title: data.title || "zk0",
    description: data.description || "",
    canonical: data.canonical_url,
    ogImage: data.og_image,
    html,
  };
}
