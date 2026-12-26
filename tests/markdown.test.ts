import { describe, expect, it } from "vitest";
import {
  loadMarkdown,
  mermaidFencesToDivs,
  renderMarkdownContent,
  rewriteDocLinks,
} from "@/lib/markdown";
import { INNER_FOOTER_COPY } from "@/lib/site";

describe("markdown", () => {
  it("rewrites legacy doc hrefs", () => {
    expect(rewriteDocLinks("[x](INSTALLATION)")).toContain("/docs/installation/");
    expect(rewriteDocLinks("/docs/ARCHITECTURE.html")).toContain(
      "/docs/architecture/",
    );
  });

  it("loads article frontmatter including pirin canonical", () => {
    const page = loadMarkdown("articles/throw-the-leader-arm-away.md");
    expect(page.canonical).toBe(
      "https://www.pirin.ai/insights/throw-the-leader-arm-away",
    );
    expect(page.html).toContain("SO-101");
  });

  it("unifies entity attribution in the inner-page footer", () => {
    expect(INNER_FOOTER_COPY).toBe(
      "© 2026 CocoonHive LLC dba zk0. Built with Flower, LeRobot, and SmolVLA.",
    );
  });

  it("turns mermaid fences into .mermaid divs", () => {
    const html = mermaidFencesToDivs("```mermaid\ngraph TD\nA-->B\n```");
    expect(html).toContain('<div class="mermaid">');
    expect(html).toContain("graph TD");
    const page = loadMarkdown("docs/architecture.md");
    expect(page.html).toContain('class="mermaid"');
  });

  it("keeps mermaid style lines raw with no nested pre/code", () => {
    const md = [
      "Intro",
      "",
      "```mermaid",
      "graph TD",
      "    A-->B",
      "",
      "    style A fill:#BBDEFB,stroke:#1976D2,stroke-width:2px,color:#000",
      "```",
      "",
    ].join("\n");
    const html = renderMarkdownContent(md);
    const mermaid = html.match(/<div class="mermaid">([\s\S]*?)<\/div>/)?.[1] ?? "";
    expect(html).toContain('<div class="mermaid">');
    expect(mermaid).not.toMatch(/<pre|<code/);
    expect(mermaid).toContain(
      "style A fill:#BBDEFB,stroke:#1976D2,stroke-width:2px,color:#000",
    );
  });
});
