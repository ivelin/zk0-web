import { loadMarkdown } from "@/lib/markdown";
import { MarkdownPage, markdownMetadata } from "@/components/MarkdownPage";

export function generateMetadata() {
  return markdownMetadata(
    loadMarkdown("articles/the-week-our-training-box-died-three-times.md"),
    "/the-week-our-training-box-died-three-times/",
  );
}

export default function Page() {
  return (
    <MarkdownPage
      page={loadMarkdown(
        "articles/the-week-our-training-box-died-three-times.md",
      )}
    />
  );
}
