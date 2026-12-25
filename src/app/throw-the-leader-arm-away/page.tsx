import { loadMarkdown } from "@/lib/markdown";
import { MarkdownPage, markdownMetadata } from "@/components/MarkdownPage";

export function generateMetadata() {
  return markdownMetadata(
    loadMarkdown("articles/throw-the-leader-arm-away.md"),
    "/throw-the-leader-arm-away/",
  );
}

export default function Page() {
  return (
    <MarkdownPage page={loadMarkdown("articles/throw-the-leader-arm-away.md")} />
  );
}
