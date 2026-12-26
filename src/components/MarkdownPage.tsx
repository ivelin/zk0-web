import { INNER_FOOTER_COPY, SITE_URL, DEFAULT_OG } from "@/lib/site";
import { PAGE_OG_IMAGE, socialImages } from "@/lib/og";
import type { MdPage } from "@/lib/markdown";
import { MermaidInit } from "@/components/MermaidInit";

export function markdownMetadata(page: MdPage, path: string) {
  const og = page.ogImage || PAGE_OG_IMAGE[path] || DEFAULT_OG;
  const social = socialImages(og);
  const canonical = page.canonical || `${SITE_URL}${path}`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical },
    openGraph: {
      url: `${SITE_URL}${path}`,
      images: social.openGraph.images,
    },
    twitter: social.twitter,
  };
}

export function MarkdownPage({ page }: { page: MdPage }) {
  return (
    <>
      <link rel="stylesheet" href="/assets/css/page.css" />
      <link rel="stylesheet" href="/assets/css/custom.css" />
      <header className="zk0-inner-header">
        <a href="/" className="zk0-inner-brand">
          zk0<span className="zk0-inner-tld">.bot</span>
        </a>
        <nav className="zk0-inner-nav" aria-label="Inner">
          <a href="/insights/">Insights</a>
          <a href="/docs/installation/">Docs</a>
          <a href="/privacy/">Privacy</a>
        </nav>
      </header>
      <main className="page-content" aria-label="Content">
        <div
          className="wrapper"
          dangerouslySetInnerHTML={{ __html: page.html }}
        />
      </main>
      <MermaidInit />
      <footer className="site-footer">
        <div className="navigation subtle">
          <h3>Navigation</h3>
          <ul>
            <li>
              <a href="/">Home</a>
            </li>
            <li>
              <a href="/docs/installation/">Installation</a>
            </li>
            <li>
              <a href="/docs/running/">Running</a>
            </li>
            <li>
              <a href="/docs/architecture/">Architecture</a>
            </li>
            <li>
              <a href="/docs/node-operators/">Node Operators</a>
            </li>
            <li>
              <a href="/docs/design-partners/">Design Partners</a>
            </li>
            <li>
              <a href="https://github.com/zk0bot/zk0/blob/main/CONTRIBUTING.md">
                Contribute
              </a>
            </li>
            <li>
              <a href="/insights/">Insights</a>
            </li>
            <li>
              <a href="/agents/">For Agents</a>
            </li>
            <li>
              <a href="https://github.com/zk0bot/zk0">GitHub</a>
            </li>
          </ul>
        </div>
        <div className="footer-bottom">
          <p>
            {INNER_FOOTER_COPY}{" "}
            <a href="https://discord.gg/dhMnEne7RP">Discord</a> |{" "}
            <a href="/privacy/">Privacy</a> |{" "}
            <a href="/LICENSE">License</a>
          </p>
        </div>
      </footer>
    </>
  );
}
