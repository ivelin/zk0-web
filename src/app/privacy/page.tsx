import type { Metadata } from "next";
import { MarkdownPage } from "@/components/MarkdownPage";
import { PAGE_OG_IMAGE, socialImages } from "@/lib/og";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION = "How zk0.bot collects and uses information.";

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
<p>Effective December 29, 2026.</p>
<p>Questions about this site or the information collected through it: <a href="mailto:operators@zk0.bot">operators@zk0.bot</a>.</p>
<h2>What we collect</h2>
<ul>
<li><strong>Newsletter:</strong> if you subscribe, your email address, whether you confirmed, and when you subscribed or unsubscribed. Signup uses double opt-in.</li>
<li><strong>Website analytics:</strong> if analytics is turned on, Google Analytics (GA4) records pages viewed, approximate location, and device and browser details using cookies. We use it only for aggregate traffic measurement, not for ad targeting.</li>
<li><strong>Server logs:</strong> our hosting provider records standard request data such as IP address, browser user agent, and the page requested.</li>
<li><strong>Signup protection:</strong> when you subscribe, we store a one-way hash of your IP address, not the address itself, to limit repeated or abusive signups. We delete it within 2 days.</li>
<li><strong>Embedded video:</strong> the homepage shows a YouTube video preview image, so YouTube receives your IP address and browser details when the page loads. The video plays only if you click it.</li>
</ul>
<h2>Services that receive it</h2>
<ul>
<li><strong>Vercel</strong> hosts the site and keeps server logs.</li>
<li><strong>Neon</strong> stores newsletter subscriptions in a Postgres database.</li>
<li><strong>Resend</strong> sends newsletter and confirmation emails.</li>
<li><strong>Google Analytics</strong> measures aggregate site traffic.</li>
<li><strong>YouTube (Google)</strong> serves the homepage video preview image and the video if you play it. <a href="https://policies.google.com/privacy">Google's privacy policy</a> applies.</li>
</ul>
<h2>Your choices</h2>
<p>Every email includes a one-click unsubscribe link. To ask for a copy of your information or to have it deleted, email <a href="mailto:operators@zk0.bot">operators@zk0.bot</a>.</p>
<h2>Local camera video</h2>
<p>The homepage line &ldquo;Your camera video stays on your computer&rdquo; applies to local robot and node camera feeds during federated learning. It does not describe website analytics or newsletter signup.</p>`;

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
