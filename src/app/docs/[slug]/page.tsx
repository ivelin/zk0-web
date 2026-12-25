import { notFound } from "next/navigation";
import { loadMarkdown } from "@/lib/markdown";
import { MarkdownPage, markdownMetadata } from "@/components/MarkdownPage";

const SLUGS = [
  "architecture",
  "data-beats-parameters",
  "design-partners",
  "installation",
  "node-operators",
  "roadmap",
  "running",
] as const;

export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!SLUGS.includes(slug as (typeof SLUGS)[number])) return {};
  const page = loadMarkdown(`docs/${slug}.md`);
  return markdownMetadata(page, `/docs/${slug}/`);
}

export default async function DocPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!SLUGS.includes(slug as (typeof SLUGS)[number])) notFound();
  const page = loadMarkdown(`docs/${slug}.md`);
  return <MarkdownPage page={page} />;
}
