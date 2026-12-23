// The company is "Suede" (owner direction, 2026-11-21). "Suede AI" and
// "Suede Labs" are current names, never "formerly" (owner, 2026-12-21). They
// appear in Suede's own copy on this site only as the Organization's schema
// `alternateName` (exactly ["Suede AI", "Suede Labs"]), the one name line per
// discovery file, the verbatim third-party text listed below, and (rule 2,
// owner, 2026-12-21) "Suede AI" in one of two exact forms: the label form
// "Suede (Suede AI)" or the sentence form "Suede (also known as Suede AI)".
// The label form is used in the home page title and the "Built by" footer.
// "Suede AI SEO" is never used: the search practice is "Suede SEO". Episode
// titles and show notes say "Suede" too: fixTitle/fixDescription in
// feed-template.mjs render the upstream "Suede Labs AI", "Suede Labs" and
// "Suede AI" as "Suede", so every page built from them is scanned as well.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { builtByHtml } from "../notes.mjs";
import { fixDescription, fixTitle } from "../feed-template.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const pub = join(root, "public");
const ALIAS_LINE = "Suede is also known as Suede AI and Suede Labs.";
// Rule 2: the only two ways Suede's own copy may say "Suede AI" outside the
// name line and alternateName.
const FORMS = ["Suede (Suede AI)", "Suede (also known as Suede AI)"];
const ALLOWED = [
  // Business Insider headline, quoted verbatim.
  "Opens Suede Labs AI's",
  // A search query as typed.
  "Suede labs ai review",
  // The $SUEDE token ticker as episode titles style it: a product name (rule 8).
  "$SUEDE AI",
];

const files = [
  ...["index.html", "about.html", "contact.html", "404.html", "ai-instructions.html", "llms.txt", "llms-full.txt", "feed.xml"],
  ...["notes", "episodes", "topics", "appearances"].flatMap((dir) => readdirSync(join(pub, dir)).map((f) => `${dir}/${f}`)),
];

test("episode titles and show notes render every company name as Suede", () => {
  for (const [raw, want] of [
    ["Binance AMA: Suede Labs on the Music IP Stack", "Binance AMA: Suede on the Music IP Stack"],
    ["AJ Writes Crypto and Suede Labs AI", "AJ Writes Crypto and Suede"],
    ["How Suede AI\u2019s Feedback Loops", "How Suede\u2019s Feedback Loops"],
    ["Suede ai", "Suede"],
    ["$SUEDE AI Interview", "$SUEDE AI Interview"],
  ]) assert.equal(fixTitle(raw), want);
  assert.equal(
    fixDescription("Jason Colapietro (Suede Labs) on what Suede Labs AI ships.\n🔗 Suede Labs → [add link]"),
    "Jason Colapietro (Suede) on what Suede ships.\n🔗 Suede → https://suedeai.ai",
  );
});

test("Suede's own copy calls the company Suede, never Suede AI or Suede Labs", () => {
  const hits = [];
  const check = (name, source) => {
    assert.ok(source.split(ALIAS_LINE).length <= 2, `${name} repeats the alias line`);
    let text = source.replace(/"alternateName":\s*\[[^\]]*\]/g, (m) => m.replace(/[^\n]/g, " "));
    for (const literal of [ALIAS_LINE, ...FORMS, ...ALLOWED]) {
      text = text.split(literal).join(" ".repeat(literal.length));
    }
    text.split("\n").forEach((line, i) => {
      for (const m of line.matchAll(/\bsuede (?:ai|labs)\b/gi)) hits.push(`${name}:${i + 1}: ${m[0]}`);
    });
  };
  for (const file of files) check(`public/${file}`, readFileSync(join(pub, file), "utf8"));
  assert.deepEqual(hits, [], `Write "Suede" instead:\n${hits.join("\n")}`);
});

test('the home title and the "Built by" footer name the company as Suede (Suede AI)', () => {
  const home = readFileSync(join(pub, "index.html"), "utf8");
  const title = home.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
  assert.ok(title.includes("Suede (Suede AI)"), `home title: ${title}`);
  assert.ok(title.length <= 65, `home title is ${title.length} chars`);
  const footer = builtByHtml().match(/<p class="built-by-title">([\s\S]*?)<\/p>/)?.[1] ?? "";
  assert.ok(FORMS.some((form) => footer.includes(form)), `footer credit: ${footer}`);
  assert.ok(home.includes(footer), "public/index.html carries the current footer credit");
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
