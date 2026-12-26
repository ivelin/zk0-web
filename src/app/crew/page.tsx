import { loadMarkdown } from "@/lib/markdown";
import { MarkdownPage, markdownMetadata } from "@/components/MarkdownPage";

export function generateMetadata() {
  return markdownMetadata(loadMarkdown("pages/crew.md"), "/crew/");
}

export default function Page() {
  return <MarkdownPage page={loadMarkdown("pages/crew.md")} />;
}
