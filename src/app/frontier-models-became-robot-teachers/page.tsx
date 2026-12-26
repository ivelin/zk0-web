import { loadMarkdown } from "@/lib/markdown";
import { MarkdownPage, markdownMetadata } from "@/components/MarkdownPage";

export function generateMetadata() {
  return markdownMetadata(
    loadMarkdown("articles/frontier-models-became-robot-teachers.md"),
    "/frontier-models-became-robot-teachers/",
  );
}

export default function Page() {
  return (
    <MarkdownPage
      page={loadMarkdown("articles/frontier-models-became-robot-teachers.md")}
    />
  );
}
