import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const htmlPath = path.join(root, "site", "video-drafts", "kampusai-reel", "index.html");
const outputDir = path.join(root, "site", "public", "media");
const previewPath = path.join(root, "site", "video-drafts", "kampusai-reel", "preview.png");

await mkdir(outputDir, { recursive: true });

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".woff2": "font/woff2",
};
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url || "/", "http://127.0.0.1").pathname);
    const filePath = path.resolve(root, `.${pathname}`);
    if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
      response.writeHead(403).end();
      return;
    }
    const body = await readFile(filePath);
    response.writeHead(200, { "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1080, height: 1920 },
    deviceScaleFactor: 1,
  });
  const port = server.address().port;
  await page.goto(`http://127.0.0.1:${port}/site/video-drafts/kampusai-reel/index.html`, { waitUntil: "load" });
  await page.evaluate(() => window.reelReady);
  await page.evaluate(() => window.previewAt(3.1));
  await page.screenshot({ path: previewPath });

  const recorded = await page.evaluate(() => window.recordReel());
  const extension = recorded.mimeType.includes("mp4") ? "mp4" : "webm";
  const outputPath = path.join(outputDir, `kampusai-reel-draft.${extension}`);
  await writeFile(outputPath, Buffer.from(recorded.base64, "base64"));

  console.log(JSON.stringify({
    outputPath,
    previewPath,
    mimeType: recorded.mimeType,
    bytes: recorded.bytes,
    durationSeconds: recorded.durationSeconds,
  }));
} finally {
  await browser.close();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}
