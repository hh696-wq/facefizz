import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
}

test("server-renders the FaceFizz landing page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /FACEFIZZ\.FUN/);
  assert.match(html, /今天想变成谁/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /8 CURATED EFFECTS/);
});

test("keeps the eight-tile showcase connected to the camera experience", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(page, /const featuredEffectIds: EffectId\[\] = \["bighead", "bunny", "heartframe", "cat", "halloween", "magazine", "bg-space", "glasses"\]/);
  assert.match(page, /onClick=\{\(\) => openCamera\(effect\)\}/);
  assert.match(page, /className="camera-modal"/);
  assert.match(page, /navigator\.mediaDevices\.getUserMedia/);
  assert.match(page, /canvasRef\.current/);
  assert.match(css, /\.tile-8\s*\{\s*grid-column:\s*span 12/);
});

test("mirrors only the camera source so effect text stays readable", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(page, /mirroredContext\.setTransform\(-1, 0, 0, 1, sourceWidth, 0\)/);
  assert.match(page, /const data = sourceCanvas\?\.toDataURL/);
  assert.doesNotMatch(css, /canvas\.mirrored/);
  assert.doesNotMatch(page, /exportContext\.scale\(-1, 1\)/);
});
