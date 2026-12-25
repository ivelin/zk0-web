import { describe, expect, it } from "vitest";
import { loadMarkdown, rewriteDocLinks } from "@/lib/markdown";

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
});
