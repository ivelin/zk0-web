import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/lib/articles";
import { OG_HEIGHT, OG_WIDTH, PAGE_OG_IMAGE } from "@/lib/og";
import { markdownMetadata } from "@/components/MarkdownPage";
import { loadMarkdown } from "@/lib/markdown";

function pngSize(buf: Buffer): { width: number; height: number } {
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function jpegSize(buf: Buffer): { width: number; height: number } {
  let i = 2;
  while (i < buf.length - 8) {
    if (buf[i] !== 0xff) {
      i += 1;
      continue;
    }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return {
        height: buf.readUInt16BE(i + 5),
        width: buf.readUInt16BE(i + 7),
      };
    }
    const len = buf.readUInt16BE(i + 2);
    i += 2 + len;
  }
  throw new Error("JPEG SOF not found");
}

function imageSize(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  if (buf[0] === 0x89 && buf[1] === 0x50) return pngSize(buf);
  if (buf[0] === 0xff && buf[1] === 0xd8) return jpegSize(buf);
  throw new Error(`unsupported image ${filePath}`);
}

describe("OG images", () => {
  it("uses exact 1200x630 files for home, insights, and all articles", () => {
    const paths = [
      PAGE_OG_IMAGE["/"],
      PAGE_OG_IMAGE["/insights/"],
      ...ARTICLES.map((article) => article.ogImage),
    ];
    const unique = [...new Set(paths)];
    for (const rel of unique) {
      const abs = path.join(process.cwd(), "public", rel.replace(/^\//, ""));
      expect(fs.existsSync(abs), rel).toBe(true);
      const size = imageSize(abs);
      expect(size, rel).toEqual({ width: OG_WIDTH, height: OG_HEIGHT });
    }
  });

  it("sets twitter summary_large_image, @ivelini, and 1200x630 on article pages", () => {
    const meta = markdownMetadata(
      loadMarkdown("articles/throw-the-leader-arm-away.md"),
      "/throw-the-leader-arm-away/",
    );
    expect(meta.twitter.card).toBe("summary_large_image");
    expect(meta.twitter.site).toBe("@ivelini");
    expect(meta.twitter.creator).toBe("@ivelini");
    expect(meta.openGraph.images[0].width).toBe(1200);
    expect(meta.openGraph.images[0].height).toBe(630);
  });
});
