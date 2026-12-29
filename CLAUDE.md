# mirzawr.com — notes for Claude

Owner: Mirza (product designer, not a developer). Talk to him in Indonesian, plain words, no jargon. He prefers clarifying questions before big changes.

## What this is
- Static portfolio site, hosted on Vercel (project `mirzawr-portfolio`), domain mirzawr.com (DNS at Niagahoster).
- `index.html` holds everything (inline CSS/JS, hash routing: #adaro #ajaib #qazwa #bni; sections #home #projects #study #experience #work).
- Study cases live in the `CASES` object inside index.html (block types: p, cards, fig, figAfter, table, list, annot, feature, imgbox, sub, ol, quote).
- Images in `assets/` (webp). Design source: Figma file H3xKcxupTBgsO9CvZwJbWf.
- `api/visits.js` = visitor counter (Upstash Redis via Vercel Storage, `VISITS_OFFSET=300`). Never commit secrets.

## Upwork version (mirzawr.com/upwork)
- `upwork.html` is GENERATED from `index.html` by `node tools/make-upwork.mjs` — never edit it by hand.
- After ANY change to index.html, run the script and commit upwork.html too (otherwise /upwork goes stale).
- It removes the Connect section + email; both "Let's talk" buttons open Mirza's Upwork profile. Study cases work as /upwork#adaro etc.
- Hidden: `noindex` meta + X-Robots-Tag header (vercel.json); never link to /upwork from the main site.
- Game links get `?from=upwork` so the games' Back button returns to /upwork.

## How to ship a change (always)
1. Never push straight to `main` — `main` is the live site.
2. Make the change on a new branch (e.g. `edit/<short-name>`), commit, push.
3. Vercel builds a Preview for that branch automatically. Give Mirza the preview link.
   - Do NOT guess the URL from the branch name: the full name is longer than 63 chars, so Vercel
     shortens it (e.g. `mirzawr-portfolio-git-cla-2ce283-mirzawirashalci-9672s-projects.vercel.app`)
     and a guessed link opens a Google search instead.
   - Get the real link: after pushing, read the commit status
     (`curl -sS https://api.github.com/repos/mirzawirashalci-git/mirzawr-portfolio/commits/<sha>/status`,
     context "Vercel"); its `target_url` is the Vercel deployment page. Give Mirza that page and tell him
     to click **Visit**, or use the first link under "Domains" (the branch link, it updates on every push).
4. Only after Mirza says it looks good: merge the branch into `main` and push → live on mirzawr.com within ~1 minute.
5. If something goes wrong live: Vercel → Instant Rollback, or revert the merge commit.

## Design rules kept so far
- Home: soft blue gradient, top underwater light shafts + bottom caustics (WebGL), pixel clownfish follows cursor.
- Personal Projects = a dock of moving app icons (`.dock-row`, script "Project icons" in index.html, sprites in `assets/icons/`). Each icon keeps its project's own style; name + short category label, no description. When a sprite file changes, bump `V` in that script and `?v=` in the two icon preload tags in the head; also refresh its first frame in `STILL` (small inlined images shown until the big sheets load, so icons are never empty). Mirza compared this with free-standing objects and kept the dock (Dec 2026). No panel behind the icons (Mirza found it off-style). The icons sit close under the section text (32px, Mirza: farther looks like another section); hover growth is small so nothing covers that text. Phones: rows of 3 + 2, all in view, no sideways swipe (Mirza's choice). Characters may leave the tile, but nothing may look cut off (canvas = 1.8 x 1.6 tiles). Anemone Cove = one single purple anemone (the star, reaches past the tile), slow sway; round clownfish shaped like the site's pixel fish (short, tall body, small round tail; never stretched) pass between the tentacles; no sand and no dark base visible. Smash Monday = neutral white background (Mirza did not want a color).
- Study case pages: white background, no effects, no fish, no bubbles; Back pill in bottom nav.
- Browser title always "Mirza's Portfolio".
- Social preview: `og-image.jpg` (1200×630) + OG/Twitter meta tags in index.html head. When the image changes, bump `?v=` in both og:image and twitter:image, then re-scrape in Meta Sharing Debugger (developers.facebook.com/tools/debug) for mirzawr.com and www.mirzawr.com.
