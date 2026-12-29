import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FOOTER_COPY } from "@/lib/site";

const ROOT = path.join(__dirname, "..");
const GUARD_FILE = path.normalize(path.join(__dirname, "public-entity.test.ts"));
const SCAN_DIRS = ["src", "content", "public", "e2e", "tests"];

function walk(dir: string, files: string[]): void {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      walk(full, files);
    } else {
      files.push(full);
    }
  }
}

describe("public copy", () => {
  it("keeps content/home.html footer in sync with FOOTER_COPY", () => {
    const html = fs.readFileSync(
      path.join(ROOT, "content", "home.html"),
      "utf8",
    );
    const match = html.match(
      /<div class="z-footer-bottom">\s*<p>([\s\S]*?)<\/p>/,
    );
    expect(match?.[1]).toBe(FOOTER_COPY);
    expect(FOOTER_COPY).toBe("Built with Flower, LeRobot, and SmolVLA.");
  });

  it("privacy page names processors and contact, not a person or former entity", () => {
    const src = fs.readFileSync(
      path.join(ROOT, "src", "app", "privacy", "page.tsx"),
      "utf8",
    );
    const htmlMatch = src.match(/const HTML = `([\s\S]*?)`;/);
    const html = htmlMatch?.[1] ?? "";
    expect(src).toContain('"How zk0.bot collects and uses information."');
    expect(html).not.toMatch(/Ivelin|CocoonHive|the zk0 project|zk0 Robotics/i);
    expect(html).toContain("Vercel");
    expect(html).toContain("Neon");
    expect(html).toContain("Resend");
    expect(html).toContain("Google Analytics");
    expect(html).toContain("operators@zk0.bot");
    expect(html).toContain("Effective");
    expect(html).toContain("Signup protection");
    expect(html).toContain("Embedded video");
    expect(html).toContain("YouTube (Google)");
  });
});

describe("no former entity name in public trees", () => {
  // Guard (CocoonHive): fail if /cocoon ?hive/i appears anywhere in src/,
  // content/, public/, e2e/, tests/ except this file.
  it("does not mention the former entity name", () => {
    const hits: string[] = [];
    const pattern = /cocoon ?hive/i;
    for (const dir of SCAN_DIRS) {
      const abs = path.join(ROOT, dir);
      if (!fs.existsSync(abs)) continue;
      const files: string[] = [];
      walk(abs, files);
      for (const file of files) {
        if (path.normalize(file) === GUARD_FILE) continue;
        const text = fs.readFileSync(file, "utf8");
        if (pattern.test(text)) {
          hits.push(path.relative(ROOT, file));
        }
      }
    }
    expect(hits).toEqual([]);
  });
});
