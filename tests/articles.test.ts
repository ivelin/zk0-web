import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/lib/articles";
import { FOOTER_COPY, footerText, PUBLIC_ENTITY, SITEMAP_PATHS } from "@/lib/site";

describe("insights articles", () => {
  it("lists the four published write-ups", () => {
    expect(ARTICLES.map((a) => a.title)).toEqual([
      "Throw the Leader Arm Away",
      "Frontier Models Became Robot Teachers",
      "The Week Our Training Box Died Three Times",
      "Open-Source Robotics Simulators, Physics Engines, and Object Libraries",
    ]);
  });

  it("includes insights and privacy in the sitemap", () => {
    expect(SITEMAP_PATHS).toContain("/insights/");
    expect(SITEMAP_PATHS).toContain("/privacy/");
  });

  it("uses the unified public-entity footer", () => {
    expect(FOOTER_COPY).toBe(footerText(PUBLIC_ENTITY));
  });
});
