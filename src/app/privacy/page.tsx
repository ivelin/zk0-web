import type { Metadata } from "next";
import { MarkdownPage } from "@/components/MarkdownPage";
import { PAGE_OG_IMAGE, socialImages } from "@/lib/og";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION =
  "How zk0 Robotics, Inc. collects and uses information on zk0.bot.";

export function generateMetadata(): Metadata {
  const og = PAGE_OG_IMAGE["/privacy/"];
  return {
    title: "Privacy — zk0",
    description: DESCRIPTION,
    alternates: { canonical: `${SITE_URL}/privacy/` },
    ...socialImages(og),
    openGraph: {
      url: `${SITE_URL}/privacy/`,
      ...socialImages(og).openGraph,
    },
  };
}

const HTML = `<p><a href="/">&larr; Back to zk0.bot</a></p>
<h1>Privacy</h1>
<p>This site and its services are operated by <strong>zk0 Robotics, Inc.</strong>, which is the data controller for information collected here.</p>
<h2>Newsletter</h2>
<p>If you subscribe, we collect your email address through double opt-in. We process that address with Resend solely to send zk0 updates. Every email includes a one-click unsubscribe link.</p>
<h2>Website analytics</h2>
<p>We may use optional Google Analytics (GA4). It is active only when configured, and it is used only for aggregate traffic measurement. We do not use it for ad targeting.</p>
<h2>Local camera video</h2>
<p>The homepage line &ldquo;Your camera video stays on your computer&rdquo; applies to local robot and node camera feeds during federated learning. It does not describe website analytics or newsletter signup.</p>
<p>Questions: <a href="mailto:operators@zk0.bot">operators@zk0.bot</a>.</p>`;

export default function PrivacyPage() {
  return (
    <MarkdownPage
      page={{
        title: "Privacy — zk0",
        description: DESCRIPTION,
        html: HTML,
        ogImage: PAGE_OG_IMAGE["/privacy/"],
      }}
    />
  );
}
