// The company is "Suede" (owner direction, 2026-11-21). "Suede AI" and
// "Suede Labs" are current names, never "formerly" (owner, 2026-12-21). They
// appear in Suede's own copy on this site only as the Organization's schema
// `alternateName` (exactly ["Suede AI", "Suede Labs"]), the one name line per
// discovery file, and the verbatim third-party text listed below. "Suede AI
// SEO" is never used: the search practice is "Suede SEO". Episode titles and show
// notes are the published episode record and stay as published, so the pages
// built from them (episodes/, topics/, appearances/, llms-full.txt and the feed's
// items) are not scanned, and episode titles are lifted out of the pages that
// list them.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const pub = join(root, "public");
const ALIAS_LINE = "Suede is also known as Suede AI and Suede Labs.";
const ALLOWED = [
  // Business Insider headline, quoted verbatim.
  "Opens Suede Labs AI's",
  // A search query as typed.
  "Suede labs ai review",
];

const feed = readFileSync(join(pub, "feed.xml"), "utf8");
const channel = feed.split("<item>")[0];
const titles = [...feed.matchAll(/<title><!\[CDATA\[(.*?)\]\]><\/title>/g)].map((m) => m[1]);
const variants = (t) => [t, t.replace(/&/g, "&amp;"), t.replace(/&/g, "&amp;").replace(/'/g, "&#39;"), t.replace(/'/g, "’")];

const files = [
  ...["index.html", "about.html", "contact.html", "404.html", "ai-instructions.html", "llms.txt"],
  ...readdirSync(join(pub, "notes")).map((f) => `notes/${f}`),
];

test("Suede's own copy calls the company Suede, never Suede AI or Suede Labs", () => {
  const hits = [];
  const check = (name, source) => {
    assert.ok(source.split(ALIAS_LINE).length <= 2, `${name} repeats the alias line`);
    let text = source.replace(/"alternateName":\s*\[[^\]]*\]/g, (m) => m.replace(/[^\n]/g, " "));
    for (const literal of [ALIAS_LINE, ...ALLOWED, ...titles.flatMap(variants)]) {
      text = text.split(literal).join(" ".repeat(literal.length));
    }
    text.split("\n").forEach((line, i) => {
      for (const m of line.matchAll(/\bsuede (?:ai|labs)\b/gi)) hits.push(`${name}:${i + 1}: ${m[0]}`);
    });
  };
  for (const file of files) check(`public/${file}`, readFileSync(join(pub, file), "utf8"));
  check("public/feed.xml (channel)", channel);
  assert.deepEqual(hits, [], `Write "Suede" instead:\n${hits.join("\n")}`);
});

test("the company's alternateName is exactly Suede AI and Suede Labs", () => {
  for (const file of ["index.html", "about.html", "contact.html"]) {
    const html = readFileSync(join(pub, file), "utf8");
    const lists = [...html.matchAll(/"alternateName":\s*(\[[^\]]*\])/g)]
      .map((m) => JSON.parse(m[1]))
      .filter((names) => names.some((name) => /^Suede\b/.test(name)));
    assert.deepEqual(lists, [["Suede AI", "Suede Labs"]], `public/${file}`);
  }
});

test("each discovery file carries the name line exactly once", () => {
  for (const file of ["llms.txt", "llms-full.txt", "ai-instructions.html"]) {
    const text = readFileSync(join(pub, file), "utf8");
    assert.equal(text.split(ALIAS_LINE).length - 1, 1, `public/${file}`);
  }
});

test('no page calls Suede AI or Suede Labs a former name, or uses "Suede AI SEO"', () => {
  // Match the keyword, then inspect a short window around it, so no
  // whole-file regex backtracks across long lines.
  const keyword = /formerly|former names?|previously|once known as/gi;
  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
      d.isDirectory() ? walk(join(dir, d.name)) : /\.(html|txt|xml|json)$/.test(d.name) ? [join(dir, d.name)] : [],
    );
  const hits = [];
  for (const path of walk(pub)) {
    const text = readFileSync(path, "utf8");
    if (/suede\s+ai\s+seo/i.test(text)) hits.push(`${path}: Suede AI SEO`);
    for (const m of text.matchAll(keyword)) {
      const window = text.slice(Math.max(0, m.index - 160), m.index + m[0].length + 160);
      if (/\bsuede\s+(?:ai|labs)\b/i.test(window)) hits.push(`${path}: ${window}`);
    }
  }
  assert.deepEqual(hits, []);
});
