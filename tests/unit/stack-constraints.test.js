// Executable form of the stack rules that used to live only in AGENTS.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "..");
const read = (rel) => readFileSync(join(root, rel), "utf8");

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) walk(abs, out);
    else out.push(abs);
  }
  return out;
}

const rel = (abs) => abs.slice(root.length + 1);

const htmlFiles = walk(join(root, "public")).filter((f) => f.endsWith(".html"));
const classFiles = walk(join(root, "public")).filter((f) => /\.(html|js)$/.test(f));

const bannedDeps = [
  "react",
  "react-dom",
  "next",
  "vue",
  "nuxt",
  "svelte",
  "@sveltejs/kit",
  "vite",
  "webpack",
  "parcel",
  "astro",
  "gsap",
  "framer-motion",
  "@angular/core",
  "solid-js",
  "preact",
  "serve",
  "alpinejs",
];

// Class tokens that hard-code a physical direction. Logical utilities (ms-, me-, ps-, pe-,
// border-s, inset-s, text-start) are allowed. Bare English words are not tokens.
const physicalClass =
  /(?:^|[\s"'`])(?:[\w-]+:)*(?:ml|mr|pl|pr|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|left|right)-[\w[\]/.%-]+|(?:^|[\s"'`])(?:[\w-]+:)*(?:text-left|text-right|float-left|float-right|border-l|border-r)(?=[\s"'`]|$)/;

test("pages are English and do not offer another language", () => {
  const problems = [];
  for (const file of htmlFiles) {
    const text = readFileSync(file, "utf8");
    if (!/<html[^>]*\slang="en"/i.test(text)) problems.push(`${rel(file)}: html lang is not en`);
    if (/hreflang/i.test(text)) problems.push(`${rel(file)}: hreflang`);
  }
  assert.deepEqual(problems, []);
});

test("HTML and the manifest use relative internal URLs", () => {
  const problems = [];
  const attr = /(?:href|src|action|poster)\s*=\s*(["'])(\/[^"']*)\1/gi;
  for (const file of htmlFiles) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(attr)) {
      if (match[2].startsWith("//")) continue;
      problems.push(`${rel(file)}: ${match[0]}`);
    }
  }
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  const urls = [manifest.start_url, ...manifest.icons.map((icon) => icon.src)];
  for (const url of urls) {
    if (typeof url === "string" && url.startsWith("/") && !url.startsWith("//")) {
      problems.push(`public/manifest.webmanifest: ${url}`);
    }
  }
  assert.deepEqual(problems, []);
});

test("shipped HTML and JS do not use physical direction classes", () => {
  const problems = [];
  for (const file of classFiles) {
    const text = readFileSync(file, "utf8");
    if (physicalClass.test(text)) problems.push(rel(file));
  }
  assert.deepEqual(problems, []);
});

test("the app does not take a UI framework or a bundler", () => {
  const pkg = JSON.parse(read("package.json"));
  const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  assert.deepEqual(
    names.filter((name) => bannedDeps.includes(name)),
    [],
  );
  assert.equal(pkg.license, "MIT");
  assert.match(pkg.scripts["build:css"], /^\.\/bin\/tailwindcss\b/);
  for (const file of [
    "vite.config.js",
    "webpack.config.js",
    "next.config.js",
    "postcss.config.js",
  ]) {
    assert.equal(existsSync(join(root, file)), false, file);
  }
});

test("robots.txt disallows every crawler", () => {
  const text = read("public/robots.txt");
  assert.match(text, /User-agent:\s*\*/);
  assert.match(text, /Disallow:\s*\//);
});
