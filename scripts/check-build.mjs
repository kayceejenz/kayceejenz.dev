import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const dist = resolve("dist");
const pathFor = (route) =>
  resolve(dist, `.${route.endsWith("/") ? route + "index.html" : route}`);
const readPage = (route) => readFileSync(pathFor(route), "utf8");
const projects = readdirSync(resolve(dist, "projects"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => `/projects/${entry.name}/`);
assert.equal(projects.length, 8, "all project pages are present");

const routes = [
  "/",
  "/work/",
  "/about/",
  "/about/github/",
  "/about/linkedin/",
  ...projects,
];
for (const route of routes) {
  const html = readPage(route);
  assert.match(html, /<title>[^<]+<\/title>/, route);
  assert.doesNotMatch(html, /<!-- site-(?:header|footer)/, route);
  if (route !== "/about/github/" && route !== "/about/linkedin/") {
    assert.match(html, /<nav aria-label="Main navigation">/, route);
    assert.match(html, /<footer class="wrap">/, route);
  }
  for (const [, path] of html.matchAll(/(?:href|src)="(\/(?!\/)[^"?#]*)/g)) {
    assert.ok(
      existsSync(pathFor(path)),
      `${route} references missing output ${path}`,
    );
  }
}
assert.match(readPage("/"), /Featured Work/);
assert.match(readPage("/work/"), /data-filter="production"/);
assert.match(readPage("/about/"), /id="contact"/);
assert.match(readPage("/projects/flipeet-pay/"), /Technical demo/);
assert.match(
  readPage("/projects/agent-tool-experimentation-platform/"),
  /https:\/\/agent\.kayceejenz\.dev\//,
);
assert.match(
  readPage("/projects/rag-experimentation-platform/"),
  /https:\/\/rag\.kayceejenz\.dev\//,
);
console.log(
  `Verified ${routes.length} routes, shared layout, featured content, and internal assets.`,
);
