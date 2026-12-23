# Podcast Sync

YouTube → Podcast RSS pipeline for [@aisuede](https://youtube.com/@aisuede).

Pulls new episodes, syncs audio to Cloudflare R2, and serves a standard podcast RSS feed via Vercel — so the YouTube channel is also listenable in any podcast app.

## How it works

`sync.js` fetches new uploads, uploads audio to R2, and writes `synced.json` as the sync state. The generated feed is served through the `public/` + `vercel.json` deployment.

`public/feed.xml` is generated output — never edit it by hand. Its shape lives in
`feed-template.mjs`, shared by `sync.js` (which needs YouTube and R2) and
`regen-feed.mjs` (which does not). To change the feed, edit the template and run
`npm run regen:feed`; `npm run check:feed` fails if the committed XML has drifted
from the template. `build-episodes.mjs` then regenerates the episode pages, the
topic hubs under `/topics`, and the sitemap from the feed. A hub is defined in
`keywords.mjs` (`TOPIC_HUBS`); `topics.mjs` decides which episodes belong to it
from each episode's own show notes, picks related episodes, and finds the Suede
products the notes name (`suede-sites.mjs`, live-checked links only).

## Run

```bash
npm install
cp .env.example .env   # fill in R2 + YouTube credentials
npm run sync
```

## Naming

The company is "Suede" (owner direction, 2026-11-21); the show is "AI Suede". Sub-brands drop "AI" and "Labs" ("Suede SEO", "Suede GEO", "Suede IP Registry"). "Suede AI" and "Suede Labs" are current names, never "formerly", "former name" or "previously" (owner, 2026-12-21). In Suede's own copy (pages, notes, the feed's channel copy, llms.txt, ai-instructions) they appear only as the Organization's schema `alternateName` (exactly `["Suede AI", "Suede Labs"]`), the one name line "Suede is also known as Suede AI and Suede Labs." in each of `llms.txt`, `llms-full.txt` and `ai-instructions.html`, the verbatim third-party text listed in `test/brand-name.test.mjs`, and "Suede AI" in page titles, the first FAQ and repeated lines such as footers (owner rule 2, 2026-12-21). That last use takes one of two exact forms: the label form "Suede (Suede AI)" in titles and short credits, or the sentence form "Suede (also known as Suede AI)" where Suede is the subject of a sentence. Suede still goes first, no other variant is used, and "Suede Labs" is never added. Here the home page `<title>` ("AI Suede Podcast | Jason Colapietro and Suede (Suede AI)") and the "Built by Suede (Suede AI) in West Palm Beach, Florida" footer (`builtByHtml` in `notes.mjs`) use the label form; the home page has no FAQ. "Suede AI SEO" is never used; the search practice is "Suede SEO". Episode titles and show notes say "Suede" too: `fixTitle`/`fixDescription` in `feed-template.mjs` render the upstream YouTube copy's "Suede Labs AI", "Suede Labs" and "Suede AI" (any letter case) as "Suede", so episode pages, topic hubs, appearances, `llms-full.txt` and the feed's items carry "Suede". The `$SUEDE` token ticker, styled "$SUEDE AI" in some titles, is a product name and keeps its spelling. Episode URLs never move: `PINNED_SLUGS` in `build-episodes.mjs` holds every slug a retitle would change. `test/brand-name.test.mjs` (in `npm test`) checks that the home title and footer keep the label form, and fails any other "Suede AI" or "Suede Labs" anywhere in `public/` (episode pages and the feed's items included), a different `alternateName` list, a missing or repeated name line, "Suede AI SEO", or "formerly"-style wording next to either name anywhere in `public/`.
