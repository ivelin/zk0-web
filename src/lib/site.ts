export const SITE_URL = (
  process.env.SITE_URL || "https://zk0.bot"
).replace(/\/$/, "");

export const DEFAULT_OG = "/assets/og/home-og.png";

/**
 * Public legal entity on zk0.bot. Set to null to omit the entity name
 * everywhere (footer, privacy, JSON-LD legalName, CAN-SPAM sender line).
 */
export const PUBLIC_ENTITY: string | null = "zk0 Robotics, Inc.";

export const EMAIL_POSTAL_ADDRESS =
  "2235 E 6th St, Suite 101, Austin, TX 78702";

export function footerText(entity: string | null = PUBLIC_ENTITY): string {
  const who = entity ?? "zk0";
  const punct = who.endsWith(".") ? "" : ".";
  return `© 2026 ${who}${punct} Built with Flower, LeRobot, and SmolVLA.`;
}

export function legalNameFor(
  entity: string | null = PUBLIC_ENTITY,
): string | undefined {
  return entity ?? undefined;
}

export function privacyDescription(
  entity: string | null = PUBLIC_ENTITY,
): string {
  const who = entity ?? "zk0";
  return `How ${who} collects and uses information on zk0.bot.`;
}

export function privacyOperatorHtml(
  entity: string | null = PUBLIC_ENTITY,
): string {
  if (entity) {
    return `This site is operated by <strong>${entity}</strong>.`;
  }
  return "This site is operated by the zk0 project.";
}

export function emailFooter(entity: string | null = PUBLIC_ENTITY): string {
  const who = entity ?? "zk0";
  return `${who} · ${EMAIL_POSTAL_ADDRESS}`;
}

export const FOOTER_COPY = footerText();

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
