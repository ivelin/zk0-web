import { loadMarkdown } from "@/lib/markdown";
import { MarkdownPage, markdownMetadata } from "@/components/MarkdownPage";

export function generateMetadata() {
  return markdownMetadata(
    loadMarkdown(
      "articles/open-source-robotics-simulators-physics-engines-object-libraries.md",
    ),
    "/open-source-robotics-simulators-physics-engines-object-libraries/",
  );
}

export default function Page() {
  return (
    <MarkdownPage
      page={loadMarkdown(
        "articles/open-source-robotics-simulators-physics-engines-object-libraries.md",
      )}
    />
  );
}
