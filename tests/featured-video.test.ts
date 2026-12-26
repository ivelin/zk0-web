import { describe, expect, it } from "vitest";
import {
  FEATURED_VIDEO,
  featuredVideoEmbedUrl,
  featuredVideoPosterUrl,
} from "@/config/featured-video";

describe("featured video config", () => {
  it("points at the daily YouTube explainer", () => {
    expect(FEATURED_VIDEO.youtubeId).toBe("Wjdth5Ee42A");
    expect(FEATURED_VIDEO.duration).toBe("10:49");
    expect(FEATURED_VIDEO.watchUrl).toBe("https://youtu.be/Wjdth5Ee42A");
    expect(featuredVideoPosterUrl()).toBe(
      "https://i.ytimg.com/vi/Wjdth5Ee42A/maxresdefault.jpg",
    );
    expect(featuredVideoPosterUrl("hqdefault")).toContain("hqdefault.jpg");
    expect(featuredVideoEmbedUrl()).toBe(
      "https://www.youtube-nocookie.com/embed/Wjdth5Ee42A?autoplay=1&rel=0",
    );
  });
});
