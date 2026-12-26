import { describe, expect, it } from "vitest";
import {
  loadMarkdown,
  mermaidFencesToDivs,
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

  it("keeps legacy inner-page footer copy", () => {
    expect(INNER_FOOTER_COPY).toBe(
      "© 2026 CocoonHive LLC dba zk0. Powered by Flower, LeRobot, and SmolVLA.",
    );
  });

  it("turns mermaid fences into .mermaid divs", () => {
    const html = mermaidFencesToDivs("```mermaid\ngraph TD\nA-->B\n```");
    expect(html).toContain('<div class="mermaid">');
    expect(html).toContain("graph TD");
    const page = loadMarkdown("docs/architecture.md");
    expect(page.html).toContain('class="mermaid"');
  });
});
