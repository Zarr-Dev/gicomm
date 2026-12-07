import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const pages = ["index.html", "login.html", "dashboard.html", "admin.html", "product.html"];

test("all public Gicomm pages load the shared Plus Jakarta Sans + Inter system", async () => {
  for (const path of pages) {
    const html = await readFile(new URL("../" + path, import.meta.url), "utf8");
    assert.match(html, /family=Inter:wght@400;500;600;700;800/);
    assert.match(html, /family=Plus\+Jakarta\+Sans:wght@500;600;700;800/);
    assert.match(html, /css\/brand-system\.css/);
    assert.match(html, /rel="icon" type="image\/svg\+xml" href="\/assets\/gicomm-butterfly\.svg"/);
    assert.doesNotMatch(html, /data:image\/png;base64/);
  }
});

test("all brand marks use the uploaded Gicomm butterfly rather than a generated or letter placeholder", async () => {
  for (const path of pages) {
    const html = await readFile(new URL("../" + path, import.meta.url), "utf8");
    assert.match(html, /src="\/assets\/gicomm-butterfly\.svg"/);
    assert.doesNotMatch(html, /class="market-brand-mark">G/);
    assert.doesNotMatch(html, /class="brand-mark">\s*G\s*</);
  }
});

test("brand stylesheet sets display and body fonts without changing component metrics", async () => {
  const css = await readFile(new URL("../css/brand-system.css", import.meta.url), "utf8");
  assert.match(css, /--gicomm-font-display:\s*"Plus Jakarta Sans"/);
  assert.match(css, /--gicomm-font-body:\s*"Inter"/);
  assert.match(css, /h1, h2, h3, h4, h5, h6,[\s\S]*?font-family:\s*var\(--gicomm-font-display\)/);
  assert.match(css, /\*\s*\{[\s\S]*?font-family:\s*var\(--gicomm-font-body\)/);
  assert.match(css, /object-fit:\s*contain/);
  assert.doesNotMatch(css, /font-size\s*:/);
  assert.doesNotMatch(css, /line-height\s*:/);
});

test("the Gicomm icon embeds the uploaded transparent PNG source without a new drawn symbol", async () => {
  const svg = await readFile(new URL("../assets/gicomm-butterfly.svg", import.meta.url), "utf8");
  assert.match(svg, /viewBox="0 0 128 128"/);
  assert.match(svg, /data:image\/png;base64,/);
  assert.match(svg, /preserveAspectRatio="none"/);
  assert.doesNotMatch(svg, /<text\b|<rect\b|<path\b|linearGradient|feGaussianBlur/);
});