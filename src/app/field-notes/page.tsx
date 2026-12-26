import { loadMarkdown } from "@/lib/markdown";
import { MarkdownPage, markdownMetadata } from "@/components/MarkdownPage";

export function generateMetadata() {
  return markdownMetadata(loadMarkdown("pages/field-notes.md"), "/field-notes/");
}

export default function Page() {
  return <MarkdownPage page={loadMarkdown("pages/field-notes.md")} />;
}
