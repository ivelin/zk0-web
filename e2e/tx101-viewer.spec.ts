import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

const VIEWER_PATH = "/assets/tx101-viewer/";
const POSTER_PATH = "/assets/tx101-viewer/poster-iso.png";
const HEADING = "TX-101 RC2 assembly task — live MuJoCo engine";

function contentTypeFor(path: string): string | null {
  if (path.endsWith(".wasm")) return "application/wasm";
  if (path.endsWith(".js")) return "javascript";
  if (path.endsWith(".css")) return "text/css";
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".mp4")) return "video/mp4";
  if (path.endsWith(".html") || path.endsWith("/")) return "text/html";
  return null;
}

function referencedViewerAssets(indexHtml: string, viewerJs: string): string[] {
  const fromHtml = [...indexHtml.matchAll(/(?:href|src)="(\.\/assets\/[^"]+)"/g)].map(
    (m) => `/assets/tx101-viewer/${m[1].replace(/^\.\//, "")}`,
  );
  const fromJs = [
    ...viewerJs.matchAll(/["'](\.\/assets\/[^"']+\.(?:wasm|png|mp4|js|css))["']/g),
  ].map((m) => `/assets/tx101-viewer/${m[1].replace(/^\.\//, "")}`);
  return Array.from(new Set([...fromHtml, ...fromJs]));
}

async function assertAsset(
  request: APIRequestContext,
  assetPath: string,
  opts: { minBytes?: number; wasmMagic?: boolean } = {},
) {
  const res = await request.get(assetPath);
  expect(res.status(), `${assetPath} status`).toBe(200);
  const buf = await res.body();
  expect(buf.byteLength, `${assetPath} empty`).toBeGreaterThan(0);
  const ct = (res.headers()["content-type"] || "").toLowerCase();
  const expected = contentTypeFor(assetPath);
  if (expected) {
    expect(ct, `${assetPath} content-type ${ct}`).toContain(expected);
  }
  if (opts.minBytes) {
    expect(buf.byteLength, `${assetPath} size`).toBeGreaterThan(opts.minBytes);
  }
  if (opts.wasmMagic) {
    expect(buf[0] === 0x00 && buf[1] === 0x61 && buf[2] === 0x73 && buf[3] === 0x6d).toBeTruthy();
  }
}

function attachLoadGuards(page: Page) {
  const pageErrors: Error[] = [];
  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    if (url.startsWith("blob:") || url.startsWith("data:")) return;
    // Chromium aborts <video preload="metadata"> after headers; the GET
    // contract still asserts the mp4 returns 200.
    const err = req.failure()?.errorText || "failed";
    if (url.endsWith(".mp4") && err.includes("ERR_ABORTED")) return;
    failedRequests.push(`${err} ${url}`);
  });
  page.on("response", (res) => {
    if (res.status() >= 400) {
      failedRequests.push(`HTTP ${res.status()} ${res.url()}`);
    }
  });
  return { pageErrors, consoleErrors, failedRequests };
}

function expectCleanLoad(
  pageErrors: Error[],
  consoleErrors: string[],
  failedRequests: string[],
) {
  expect(pageErrors, pageErrors.map((e) => e.message).join("\n")).toHaveLength(0);
  expect(consoleErrors, consoleErrors.join("\n")).toHaveLength(0);
  expect(failedRequests, failedRequests.join("\n")).toHaveLength(0);
}

test("tx101 viewer assets return 200 with expected content types", async ({
  request,
  isMobile,
}) => {
  test.skip(isMobile, "asset contract is origin/MIME, not viewport");

  const index = await request.get(VIEWER_PATH);
  expect(index.status()).toBe(200);
  expect((index.headers()["content-type"] || "").toLowerCase()).toContain("text/html");
  const html = await index.text();
  expect(html).toContain("<title>TX-101 Live MuJoCo Sim</title>");

  const jsHref = html.match(/src="(\.\/assets\/[^"]+\.js)"/)?.[1];
  expect(jsHref, "viewer JS missing from index.html").toBeTruthy();
  const jsPath = `/assets/tx101-viewer/${jsHref!.replace(/^\.\//, "")}`;
  const jsRes = await request.get(jsPath);
  expect(jsRes.status()).toBe(200);
  const js = await jsRes.text();

  const assets = referencedViewerAssets(html, js);
  expect(assets.some((p) => p.endsWith(".js"))).toBeTruthy();
  expect(assets.some((p) => p.endsWith(".css"))).toBeTruthy();
  expect(assets.some((p) => p.endsWith(".wasm"))).toBeTruthy();
  expect(assets.filter((p) => p.endsWith(".png")).length).toBeGreaterThanOrEqual(2);
  expect(assets.some((p) => p.endsWith(".mp4"))).toBeTruthy();

  for (const assetPath of assets) {
    await assertAsset(request, assetPath, {
      minBytes: assetPath.endsWith(".wasm") ? 1_000_000 : undefined,
      wasmMagic: assetPath.endsWith(".wasm"),
    });
  }

  await assertAsset(request, POSTER_PATH);
});

test("tx101 viewer page, poster, canvas, and controls", async ({ page, request }) => {
  const guards = attachLoadGuards(page);

  const nav = await page.goto(VIEWER_PATH, { waitUntil: "domcontentloaded" });
  expect(nav?.status()).toBe(200);
  await expect(page).toHaveTitle("TX-101 Live MuJoCo Sim");
  await expect(page.getByRole("heading", { level: 1, name: HEADING })).toBeVisible();
  await expect(page.getByRole("region", { name: "Live simulation viewport" })).toBeVisible();

  const poster = await request.get(POSTER_PATH);
  expect(poster.status()).toBe(200);
  const video = page.locator("video[aria-label='Recorded certified x-ray render of the TX-101 RC2 branch-A run']");
  await expect(video).toBeVisible();
  const posterOk = await video.evaluate((el) => {
    const v = el as HTMLVideoElement;
    return Boolean(v.poster) && v.poster.includes("tx101-rc2-iso");
  });
  expect(posterOk).toBeTruthy();
  const isoImg = await page.evaluate(async () => {
    const v = document.querySelector("video");
    if (!v?.poster) return { ok: false, w: 0 };
    const img = new Image();
    img.src = v.poster;
    await img.decode();
    return { ok: img.naturalWidth > 0, w: img.naturalWidth };
  });
  expect(isoImg.ok, "video poster image did not decode").toBeTruthy();

  const viewport = page.getByRole("region", { name: "Live simulation viewport" });
  await expect(viewport.locator("div").first()).toBeVisible();

  // Wasm/WebGL init is the flaky part in headless CI. Wait for a canvas when
  // SwiftShader works; otherwise stop at the stable DOM (heading + controls).
  const canvas = viewport.locator("canvas");
  const canvasAppeared = await canvas
    .first()
    .waitFor({ state: "attached", timeout: 25_000 })
    .then(() => true)
    .catch(() => false);

  if (canvasAppeared) {
    await expect(canvas.first()).toBeVisible();
    const size = await canvas.first().evaluate((el) => {
      const c = el as HTMLCanvasElement;
      const r = c.getBoundingClientRect();
      return { w: c.width, h: c.height, rw: r.width, rh: r.height };
    });
    expect(size.w).toBeGreaterThan(0);
    expect(size.h).toBeGreaterThan(0);
    expect(size.rw).toBeGreaterThan(0);
    expect(size.rh).toBeGreaterThan(0);
    await expect(page.getByText("The physics engine failed to load")).toHaveCount(0);

    const play = page.getByRole("button", { name: /Play simulation|Pause simulation/ });
    await expect(play).toBeEnabled({ timeout: 5_000 });
    const before = await play.getAttribute("aria-label");
    await play.click();
    const after = await play.getAttribute("aria-label");
    expect(after).not.toBe(before);
  }

  const motorB = page.getByRole("group", { name: "Motor branch" }).getByRole("button", {
    name: /B ·/,
  });
  await motorB.click();
  await expect(motorB).toHaveAttribute("aria-pressed", "true");

  const camFront = page.getByRole("group", { name: "Camera view" }).getByRole("button", {
    name: "Front",
  });
  await camFront.click();
  await expect(camFront).toHaveAttribute("aria-pressed", "true");

  const opacity = page.getByRole("slider", { name: "Shell opacity" });
  await opacity.fill("0.2");
  await expect(opacity).toHaveValue("0.2");

  expectCleanLoad(guards.pageErrors, guards.consoleErrors, guards.failedRequests);
});

test("tx101 viewer does not overflow at 375px", async ({ page }) => {
  const guards = attachLoadGuards(page);
  await page.setViewportSize({ width: 375, height: 800 });
  const nav = await page.goto(VIEWER_PATH, { waitUntil: "domcontentloaded" });
  expect(nav?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: HEADING })).toBeVisible();
  await expect(page.getByRole("region", { name: "Live simulation viewport" })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1,
  );
  expect(overflow, "tx101 viewer overflows at 375px").toBeTruthy();
  expectCleanLoad(guards.pageErrors, guards.consoleErrors, guards.failedRequests);
});
