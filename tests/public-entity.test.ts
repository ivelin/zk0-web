import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  emailFooter,
  EMAIL_POSTAL_ADDRESS,
  FOOTER_COPY,
  footerText,
  legalNameFor,
  privacyDescription,
  privacyOperatorHtml,
  PUBLIC_ENTITY,
} from "@/lib/site";

const ENTITY = "zk0 Robotics, Inc.";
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

describe("public entity copy helpers", () => {
  it("uses zk0 Robotics, Inc. as the current public entity", () => {
    expect(PUBLIC_ENTITY).toBe(ENTITY);
  });

  it("derives footer, legalName, privacy, and email lines when entity is set", () => {
    expect(footerText(ENTITY)).toBe(
      "© 2026 zk0 Robotics, Inc. Built with Flower, LeRobot, and SmolVLA.",
    );
    expect(legalNameFor(ENTITY)).toBe(ENTITY);
    expect(privacyDescription(ENTITY)).toBe(
      "How zk0 Robotics, Inc. collects and uses information on zk0.bot.",
    );
    expect(privacyOperatorHtml(ENTITY)).toBe(
      "This site is operated by <strong>zk0 Robotics, Inc.</strong>.",
    );
    expect(emailFooter(ENTITY)).toBe(
      `zk0 Robotics, Inc. · ${EMAIL_POSTAL_ADDRESS}`,
    );
  });

  it("omits the entity name when the switch is null", () => {
    expect(footerText(null)).toBe(
      "© 2026 zk0. Built with Flower, LeRobot, and SmolVLA.",
    );
    expect(legalNameFor(null)).toBeUndefined();
    expect(privacyDescription(null)).toBe(
      "How zk0 collects and uses information on zk0.bot.",
    );
    expect(privacyOperatorHtml(null)).toBe(
      "This site is operated by the zk0 project.",
    );
    expect(emailFooter(null)).toBe(`zk0 · ${EMAIL_POSTAL_ADDRESS}`);
  });

  it("keeps the CAN-SPAM postal address unchanged", () => {
    expect(EMAIL_POSTAL_ADDRESS).toBe(
      "2235 E 6th St, Suite 101, Austin, TX 78702",
    );
  });

  it("keeps content/home.html footer in sync with FOOTER_COPY", () => {
    const html = fs.readFileSync(
      path.join(ROOT, "content", "home.html"),
      "utf8",
    );
    const match = html.match(
      /<div class="z-footer-bottom">\s*<p>([\s\S]*?)<\/p>/,
    );
    expect(match?.[1].replace("&copy; ", "© ")).toBe(FOOTER_COPY);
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
