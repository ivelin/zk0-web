/**
 * Starts against an already-running `next start` (CI) or fetches BASE_URL.
 * Asserts 200 or a single-hop 308 then 200 for legacy sitemap URLs.
 */
const BASE = process.env.PARITY_BASE_URL || "http://127.0.0.1:3000";

const URLS = [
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
  "/llms.txt",
  "/robots.txt",
  "/LICENSE",
  "/site.webmanifest",
  "/favicon.ico",
  "/apple-touch-icon.png",
  "/docs/INSTALLATION.html",
  "/docs/ARCHITECTURE.html",
  "/docs/architecture/",
  "/docs/data-beats-parameters/",
  "/docs/design-partners/",
  "/docs/installation/",
  "/docs/node-operators/",
  "/docs/roadmap/",
  "/docs/running/",
  "/get-zk0bot.sh",
  "/CONTRIBUTING.html",
];

async function check(path: string) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, { redirect: "manual" });
  if (res.status === 200) {
    if (path === "/get-zk0bot.sh") {
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("text/plain")) {
        throw new Error(`${path} content-type ${ct}`);
      }
    }
    return;
  }
  if (res.status === 308) {
    const loc = res.headers.get("location");
    if (!loc) throw new Error(`${path} 308 without location`);
    const next = loc.startsWith("http") ? loc : new URL(loc, url).toString();
    const hop = await fetch(next, { redirect: "manual" });
    if (hop.status !== 200) {
      throw new Error(`${path} 308 -> ${hop.status} (${next})`);
    }
    return;
  }
  throw new Error(`${path} unexpected status ${res.status}`);
}

async function main() {
  const failures: string[] = [];
  for (const path of URLS) {
    try {
      await check(path);
      console.log("OK", path);
    } catch (err) {
      failures.push((err as Error).message);
      console.error("FAIL", (err as Error).message);
    }
  }
  if (failures.length) {
    process.exit(1);
  }
}

main();
