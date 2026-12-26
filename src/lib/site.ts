export const SITE_URL = (
  process.env.SITE_URL || "https://zk0.bot"
).replace(/\/$/, "");

export const DEFAULT_OG = "/assets/og/home-og.png";

export const FOOTER_COPY =
  "© 2026 CocoonHive LLC dba zk0. Built with Flower, LeRobot, and SmolVLA.";

export const INNER_FOOTER_COPY = FOOTER_COPY;

export const SITEMAP_PATHS = [
  "/",
  "/agents/",
  "/archive/fl-era/",
  "/crew/",
  "/evidence/",
  "/field-notes/",
  "/insights/",
  "/privacy/",
  "/throw-the-leader-arm-away/",
  "/frontier-models-became-robot-teachers/",
  "/open-source-robotics-simulators-physics-engines-object-libraries/",
  "/the-week-our-training-box-died-three-times/",
  "/docs/architecture/",
  "/docs/data-beats-parameters/",
  "/docs/design-partners/",
  "/docs/installation/",
  "/docs/node-operators/",
  "/docs/roadmap/",
  "/docs/running/",
] as const;

export const LEGACY_SITEMAP_URLS = [
  "/",
  "/agents/",
  "/archive/fl-era/",
  "/assets/tx101-viewer/",
  "/crew/",
  "/evidence/",
  "/field-notes/",
  "/throw-the-leader-arm-away/",
  "/frontier-models-became-robot-teachers/",
  "/open-source-robotics-simulators-physics-engines-object-libraries/",
  "/the-week-our-training-box-died-three-times/",
  "/docs/zk0-white-paper-Dec-2025.pdf",
  "/docs/architecture/",
  "/docs/data-beats-parameters/",
  "/docs/design-partners/",
  "/docs/installation/",
  "/docs/node-operators/",
  "/docs/roadmap/",
  "/docs/running/",
  "/docs/INSTALLATION.html",
] as const;

export function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
