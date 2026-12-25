import { loadMarkdown } from "@/lib/markdown";
import { MarkdownPage, markdownMetadata } from "@/components/MarkdownPage";

export function generateMetadata() {
  return markdownMetadata(loadMarkdown("pages/agents.md"), "/agents/");
}

export default function Page() {
  return <MarkdownPage page={loadMarkdown("pages/agents.md")} />;
}
