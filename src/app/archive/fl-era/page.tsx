import { loadMarkdown } from "@/lib/markdown";
import { MarkdownPage, markdownMetadata } from "@/components/MarkdownPage";

export function generateMetadata() {
  return markdownMetadata(
    loadMarkdown("pages/archive-fl-era.md"),
    "/archive/fl-era/",
  );
}

export default function Page() {
  return <MarkdownPage page={loadMarkdown("pages/archive-fl-era.md")} />;
}
