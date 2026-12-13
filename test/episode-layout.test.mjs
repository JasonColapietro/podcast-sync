import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

test("published field notes wrap long citation URLs too", () => {
  const directory = new URL("../public/notes/", import.meta.url);
  const notes = readdirSync(directory).filter(name => name.endsWith(".html") && name !== "index.html");
  assert.ok(notes.length > 0);
  for (const name of notes) {
    const page = readFileSync(new URL(name, directory), "utf8");
    assert.ok(/\.article\s*\{[^}]*overflow-wrap:\s*anywhere/.test(page), name);
  }
});

test("long addresses in generated show notes can wrap on a phone", () => {
  const directory = new URL("../public/episodes/", import.meta.url);
  const episodes = readdirSync(directory).filter(name => name.endsWith(".html"));
  assert.ok(episodes.length > 0);
  for (const name of episodes) {
    const page = readFileSync(new URL(name, directory), "utf8");
    const css = page.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";
    assert.ok(/\.notes\s*\{[^}]*overflow-wrap:\s*anywhere/.test(css), name);
  }
});
