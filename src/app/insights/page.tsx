import type { Metadata } from "next";
import { ARTICLES } from "@/lib/articles";
import { PAGE_OG_IMAGE, socialImages } from "@/lib/og";
import { SITE_URL } from "@/lib/site";
import { MarkdownPage } from "@/components/MarkdownPage";

export function generateMetadata(): Metadata {
  const og = PAGE_OG_IMAGE["/insights/"];
  return {
    title: "Insights — zk0",
    description:
      "Engineering write-ups from the bench and repo, starting with SO-101 pick and place without the leader arm.",
    alternates: { canonical: `${SITE_URL}/insights/` },
    ...socialImages(og),
    openGraph: {
      url: `${SITE_URL}/insights/`,
      ...socialImages(og).openGraph,
    },
  };
}

function insightsHtml(): string {
  const items = ARTICLES.map(
    (article) => `<article class="insight-card">
  <p class="insight-meta"><time>${article.date}</time> · <span class="insight-status">${article.status}</span></p>
  <h2><a href="${article.href}">${article.title}</a></h2>
  <p>${article.summary}</p>
  <p><a href="${article.href}">Read &rarr;</a></p>
</article>`,
  ).join("\n");
  return `<p><a href="/">&larr; Back to zk0.bot</a></p>
<h1>Insights</h1>
<p>Engineering write-ups from the bench and repo, starting with SO-101 pick and place without the leader arm.</p>
${items}
<p>Older notes also live at <a href="/field-notes/">/field-notes/</a>.</p>`;
}

export default function InsightsPage() {
  return (
    <MarkdownPage
      page={{
        title: "Insights — zk0",
        description:
          "Engineering write-ups from the bench and repo, starting with SO-101 pick and place without the leader arm.",
        html: insightsHtml(),
        ogImage: PAGE_OG_IMAGE["/insights/"],
      }}
    />
  );
}
