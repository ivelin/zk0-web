import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { HomeScripts } from "@/components/HomeScripts";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "zk0 — Many arms. One brain.",
  description:
    "Open-source, community-trained robotics AI. Robot arms in homes and small labs train one shared model together. Your camera video stays on your computer; only small model updates are shared.",
  alternates: { canonical: "https://zk0.bot/" },
  openGraph: {
    url: "https://zk0.bot/",
    images: [
      {
        url: absoluteUrl(
          "/assets/images/network-six-horizons-one-evening-star.webp",
        ),
        width: 1344,
        height: 756,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      absoluteUrl("/assets/images/network-six-horizons-one-evening-star.webp"),
    ],
  },
};

export default function HomePage() {
  const html = fs.readFileSync(
    path.join(process.cwd(), "content", "home.html"),
    "utf8",
  );
  return (
    <>
      <link rel="stylesheet" href="/assets/css/home.css" />
      <div className="zk0-home" dangerouslySetInnerHTML={{ __html: html }} />
      <HomeScripts />
    </>
  );
}
