export const FEATURED_VIDEO = {
  youtubeId: "Wjdth5Ee42A",
  title:
    "zk0.bot | Autonomous Personal Robots — TX-101 Rev 3.3f Deep-Dive & 55/55 Drop-In",
  publishedDate: "Dec 25, 2026",
  duration: "10:49",
  watchUrl: "https://youtu.be/Wjdth5Ee42A",
} as const;

export function featuredVideoPosterUrl(
  quality: "maxresdefault" | "hqdefault" = "maxresdefault",
): string {
  return `https://i.ytimg.com/vi/${FEATURED_VIDEO.youtubeId}/${quality}.jpg`;
}

export function featuredVideoEmbedUrl(): string {
  return `https://www.youtube-nocookie.com/embed/${FEATURED_VIDEO.youtubeId}?autoplay=1&rel=0`;
}
