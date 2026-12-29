import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { HomeScripts } from "@/components/HomeScripts";
import { PAGE_OG_IMAGE, socialImages } from "@/lib/og";
import { FOOTER_COPY, legalNameFor } from "@/lib/site";

const homeSocial = socialImages(PAGE_OG_IMAGE["/"]);

export const metadata: Metadata = {
  title: "zk0 — Many arms. One brain.",
  description:
    "Open-source, community-trained robotics AI. Robot arms in homes and small labs train one shared model together. Your camera video stays on your computer; only small model updates are shared.",
  alternates: { canonical: "https://zk0.bot/" },
  openGraph: {
    url: "https://zk0.bot/",
    images: homeSocial.openGraph.images,
  },
  twitter: homeSocial.twitter,
};

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://zk0.bot/#organization",
      name: "zk0",
      ...(legalNameFor() ? { legalName: legalNameFor() } : {}),
      url: "https://zk0.bot/",
      logo: "https://zk0.bot/assets/images/icon-512.png",
      description:
        "Open-source, community-trained robotics AI. Robot arms in homes and small labs train one shared SmolVLA model together while keeping private camera video on each local computer.",
      founder: {
        "@type": "Person",
        name: "Ivelin Ivanov",
        sameAs: ["https://x.com/ivelini"],
      },
      sameAs: [
        "https://github.com/zk0bot/zk0",
        "https://github.com/zk0bot/tx-101",
        "https://huggingface.co/zk0bot",
        "https://huggingface.co/datasets/zk0bot/tx-101-media",
        "https://x.com/ivelini",
        "https://discord.gg/dhMnEne7RP",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://zk0.bot/#website",
      name: "zk0.bot",
      url: "https://zk0.bot/",
      inLanguage: "en",
      description:
        "Open-source, community-trained robotics AI. Robot arms in homes and small labs train one shared model together. Your camera video stays on your computer; only small model updates are shared.",
      publisher: { "@id": "https://zk0.bot/#organization" },
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": "https://zk0.bot/#software",
      name: "zk0",
      description:
        "Open-source federated learning platform for training shared vision-language-action (SmolVLA-class) models across distributed SO-100/SO-101 robot arms using Flower and LeRobot.",
      url: "https://zk0.bot/",
      codeRepository: "https://github.com/zk0bot/zk0",
      programmingLanguage: "Python",
      license: "https://www.apache.org/licenses/LICENSE-2.0",
      isAccessibleForFree: true,
      author: { "@id": "https://zk0.bot/#organization" },
    },
  ],
};

export default function HomePage() {
  const html = fs
    .readFileSync(path.join(process.cwd(), "content", "home.html"), "utf8")
    .replace(
      /(<div class="z-footer-bottom">\s*<p>)[\s\S]*?(<\/p>)/,
      `$1${FOOTER_COPY.replace(/^© /, "&copy; ")}$2`,
    );
  return (
    <>
      <link rel="stylesheet" href="/assets/css/home.css" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />
      <script
        dangerouslySetInnerHTML={{
          __html: `document.body.classList.add('zk0-home');`,
        }}
      />
      <div className="zk0-home" dangerouslySetInnerHTML={{ __html: html }} />
      <HomeScripts />
    </>
  );
}
