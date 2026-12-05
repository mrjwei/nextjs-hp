# Publishing workflow (Obsidian -> MDX -> git push)

This repo stores writings in `app/writings/posts/`.

Collections (previously called “series” in the UI) are driven by frontmatter:

- `series`: collection slug (e.g. `ml-journey`)
- `seriesTitle` (optional): display title override
- `seriesOrder` (optional): non-negative integer used to order items on the collection page (`/posts/<folder>`), e.g. `0` for a series hub post and `1`–`4` for its parts. Without it, a post whose `partOf` is the folder itself is placed by `partNumber`; other posts follow, newest first

For convenience/back-compat, if a writing is inside a subfolder (e.g. `app/writings/posts/ml/...`), that folder name is treated as its `series` slug unless `series` is explicitly set.

Folders are topic series at the level a reader would browse (since the 2026-11-18 audit: `ai-and-design`, `design-in-git`, `ml-lab`, `ai-agent`), not broad categories like "AI" or "design" — tags cover those. Avoid one-post folders: a new post joins the closest existing series, and a narrower multi-part run inside it uses `partOf` (e.g. `cnn` and `autoencoders` inside `ml-lab`). Standalone posts live at the root of `app/writings/posts/`. Each folder's display title (EN and JA) lives in `app/data/series.json`; add an entry when creating a folder, otherwise the title falls back to the title-cased folder name. Moving a post to another folder changes its URL, so add a redirect in `next.config.js`.

`partOf` / `partOfTitle` / `partNumber` mark an ordered multi-part sequence (shown as "Part N of M" with prev/next links). It can match the folder (e.g. `design-in-git`) or be a narrower sequence inside it (e.g. `cnn` inside `ml-lab`). When a `partOf` slug matches a folder, `/posts/<slug>` shows the whole folder (so a hub post without `partOf` still appears there); a `partOf` sequence with no folder of its own gets its own page at `/posts/<slug>`.

## Posts vs Projects — canonical URL

A post has exactly one canonical URL, built by `getPostHref` (`lib/content/project-href.ts`; `getWritingHref` wraps it):

| Post | Canonical URL |
| --- | --- |
| In a project (`project` set) | `/projects/<project-slug>/<slug>` |
| In a series folder | `/posts/<folder>/<slug>` |
| Anything else | `/posts/<slug>` |

`/posts/<slug>` for a project post or a series post permanently redirects to its canonical URL. Every link, card, search result, sitemap and RSS entry, `<link rel="canonical">` and JSON-LD URL must come from `getPostHref`/`getWritingHref`, never a hand-built `/posts/...` string. `npm run build` enforces it for the output: `scripts/check-post-urls.mjs` (the `postbuild` step) fails if the sitemap or RSS lists a project post under `/posts`, or a project page canonicalises elsewhere. The content loader (and `prebuild`) also rejects a post that has both a series and a project.

`/projects` is a *view* over posts, not a separate content directory: any post with a `project` ID in its frontmatter is a project. It is listed at `/projects` (and `/ja/projects`) and under `/posts`, and every card for it — on either page, on Home, and in "You May Also Like" — shows the ID as a badge in the top-right corner, and links to the project URL. The post page has the badge above the title and, above the body, `CaseStudyHeader` when the post has case-study header data (below), else `ResultBlock`; its breadcrumb and prev/next stay inside the project.

To add a new project: set `project: "<ID>"` (one word, at most 12 characters, e.g. `"LingoBun"`, `"AI+Sec"`) — no routing or content-index change needed. Use the same ID on every post that belongs to that project, and on the JA translation. Retired IDs (`projects` in `app/data/retired.json`: `Interlixir`, `Strobe`) fail the build; see "Retiring a post".

`/projects` has two tiers: **Selected Work** (`tier: "flagship"`: large 16:10 cards with metric pills) and **Research, Systems & Labs** (`tier: "lab"`: compact cards with a scope badge). A project's tier is the first `tier` set on any of its posts (set it on the lead post); without one it falls back to `FLAGSHIP_PROJECT_IDS` in `lib/content/index.ts`, else `lab`. Card visuals come from the lead post's `heroImage`/`metricPills` first, then the per-project fallbacks in `lib/content/project-display.ts` (thumbnail, alt text, EN/JA pills), which also holds the lab tier's scope badges (code only: the pipeline doesn't write it).

Series and projects are mutually exclusive: a post is in one series or one project, never both. A project is not a folder: its posts live at the root of `app/writings/posts/` (and `posts-ja/`), each carrying the project ID, so their URLs are `/projects/<project-slug>/<slug>`, and the project page is `/projects/<project-slug>`. Changing a post's `project` ID (or adding or removing one) changes its URL, so add a redirect from the old URL in `next.config.js`. A post in a topic series folder (e.g. `ai-agent`) has no `project`, even when it uses a project as its example. A project's own "Part N of M" sequence uses `partOf`/`partNumber` at the root, with no folder.

`/projects` (and Home's "Selected projects") show **one card per project** (`groupProjects` in `lib/content/index.ts`). Projects are ordered newest first by each project's most recent post, the same as `/posts`. The card shows the project's lead post (the one with `lead: true`, else the most recent), so mark the overview post `lead: true`. When a project spans several posts, the card shows an "N articles" badge and links to `/projects/<project-slug>`, a page listing every post in the project. The slug is the lowercased ID with non-alphanumerics as hyphens, e.g. `AI+Sec` → `/projects/ai-sec`. A single-post project's card links straight to the post (at `/projects/<project-slug>/<slug>`). The project badge on post pages links to the project page.

Home shows 4 projects and 4 posts, skipping posts already shown as a project card and "Coming soon" placeholders. Projects: the most recently active project (by its newest post that isn't a placeholder) always takes the first slot, so new work shows up on Home as soon as it's published; the pins (project IDs in `highlights` in `lib/content/profile.ts`) fill the rest in the listed order, then the remaining projects by recency. A project with only placeholders isn't shown. Posts: the 2 newest posts always take the first two slots, so a new post shows up on Home as soon as it's published; the pins (post slugs in `highlights`) fill the rest in the listed order, skipping any already shown, then the latest if pins run out. One list covers EN and JA.

The `casestudy` tag is an ordinary tag; it has no effect on routing or on `/projects`.

Old URLs (`/writings/*`, `/work`, `/work/[slug]`, and the `/ja` equivalents) permanently redirect to their `/posts` / `/projects` counterparts (`next.config.js`).

## Project frontmatter

All optional; see `docs/templates/case-study.mdx` for the full skeleton and `ResultBlock`/`WorkCard` (`components/projects/`) for how they render:

- `project?: string` — see above.
- `lead?: boolean` — marks the post that represents its project on cards (one per project). It doesn't affect list order. See `groupProjects` in `lib/content/index.ts`.
- `track?: "transformation" | "ai-engineering" | "product-design" | "design-systems" | "security" | "research"` — powers the track filter on `/projects`. Labels: Digital transformation / 業務DX, AI systems / AIシステム, Product design / プロダクトデザイン, Design systems & ops / デザインシステム・デザインOps, Security, Research. Filter order is `trackOrder` in `lib/content/profile.ts`.
- `draft?: boolean` — excluded from all grids, search, sitemap, RSS, and direct URL access in production (`npm run build`/deploy); still fully visible in `npm run dev`. Unfinished drafts don't live in this repo: they stay outside it (e.g. in the Obsidian vault) until published with `/publish-pipeline`.
- `placeholder?: boolean` — marks a "coming soon" stand-in for a post that's announced but not written yet (e.g. a later part of a series that an overview already links to). Cards and the post page show a "Coming soon" badge, and it is never picked as a project's lead. Where it shows: its series page, its project page, prev/next and "Part N of M" links, and its own URL (which serves `noindex, follow`). Where it doesn't: Home, the all-posts list and tag counts on `/posts` and `/ja/posts`, "You May Also Like", search, the sitemap and RSS. Replace the file (dropping the flag) when the real post is published.
- `archived?: boolean` — legacy: excluded from all grids, search, sitemap and RSS, and its URL returns 404 (in dev too). Every archived post was deleted on 2026-10-15; retire a post instead (below).
- `role`, `client`, `industry`, `duration`, `stack: string[]`, `status: "production" | "pilot" | "research" | "shipped" | "archived"`, `confidential?: boolean` — case-study fields. Do not add a `result` field; it has been retired. `client` should be a type, not a name, unless the client has agreed otherwise; set `confidential: true` instead of vague wording when a detail can't be named.
- `tier?: "flagship" | "lab"` — the project's tier on `/projects` (see above). `tier: "flagship"` also switches the post to `CaseStudyHeader`.
- `heroImage?: string`, `heroAlt?: string` — the 16:10 hero on the post and the card thumbnail. Put the file in `public/images/projects/<project-slug>/` (e.g. `/images/projects/manualproof/hero.webp`); `heroAlt` is required with it.
- `timeline?: string`, `context?: string` — the snapshot grid in `CaseStudyHeader` (falling back to `duration` and `industry`).
- `metricPills?: string[]` — at most 3 (the build fails otherwise), short outcome chips on the header and card, e.g. `["12 → 0 stray-space FPs", "29 → 21 typo flags"]`.
- `aiDisclosure?: string` — one line on how AI was used in the work.
- `liveDemoUrl?: string` — a path starting with `/` or an `http(s)` URL; shows a Live demo button.
- `deepDiveSlugs?: string[]` — post slugs listed in a collapsible "Deep dives" section at the end of the post and its project page.

Setting any of `heroImage`, `timeline`, `context`, `metricPills`, `aiDisclosure`, `liveDemoUrl`, or `tier: "flagship"` renders `CaseStudyHeader` instead of `ResultBlock`.

**Localised fields.** `heroAlt`, `metricPills`, `role`, `timeline`, `context`, `aiDisclosure`, `client`, `industry` and `duration` are reader-facing text, so the JA post has its own Japanese values; every other field is shared with the EN post. `scripts/check-parity.mjs` (in `prebuild`) warns when a JA post repeats an EN value word for word.

Array-valued frontmatter (like `stack`) uses the same `[...]` JSON syntax as `tags`, e.g. `stack: ["Next.js", "Redis"]`.

## Case-study components

Components registered in `components/posts/mdx.tsx` can be used in a post's body: `<DecisionBlock>` (title, situation, options rejected, rationale, consequence, an optional visual as children; pass `lang="ja"` in JA posts for Japanese labels) and `<CaseStudyHeader>`. For a post with a vault note, write the JSX in the note itself, exactly as it should appear in the post: the pipeline copies it verbatim and translates only its text, and `/update-pipeline` replaces a post's body with its note's, so JSX added only to the MDX would be lost on the next update (the update pipeline blocks rather than drop it).

```mdx
<DecisionBlock
  title="Fix false positives at the source, not in the UI"
  situation="Reviewers were dismissing a dozen stray-space findings per page."
  optionsRejected={["Auto-dismiss low-confidence findings", "Hide the rule entirely"]}
  rationale="Silent dismissal hides real errors; reviewers must stay the judge."
  consequence="Stray-space false positives fell from 12 to 0 with no rule removed."
/>
```

## Retiring a post

To take a published post off the site for good (beginner-level, off-positioning or superseded):

1. Delete its MDX (and its JA version, if any) with `git rm`. Git history and the vault keep a copy. Also delete its `public/<slug>/` assets if nothing else uses them.
2. Add a permanent redirect for its URL, with and without its collection folder (and `/projects/<project-slug>/<slug>` if it was a project post, plus the `/ja` form, since the JA tree serves a "not translated yet" page for English-only slugs), to `/posts` (or `/ja/posts`) in `next.config.js`. The "Retired posts" rules there take a regex alternation, so usually it means adding the slug to them. If a collection is left empty, redirect its index page too and remove it from `app/data/series.json`.
3. Add its slug to `posts` in `app/data/retired.json` (and a retired project's ID to `projects`). The build then fails if the post comes back, and the publishing pipeline never republishes, restages, translates or placeholders it: links to it become plain text. The Step 0 rules in `next.config.js` read their slug list from this file, so for those adding it there also adds the redirect.
4. Set its vault note's `status` to `Retired` (optionally with `retired: YYYY-MM-DD`). `queue.sh` treats Retired notes as idle, and reports a Ready, Updated or Stage note with a retired `sitePath` as invalid. A post with no vault note needs no step here. If a retired project's posts stay as standalone posts, remove `project` from their notes too, or the next update would try to put it back.
5. Repoint links to it: `node .agents/skills/publish-pipeline/refs.mjs move <key> <new key>` for a replacement post, or grep `app/writings` and the vault (`command grep`, see the pipeline skill) and edit by hand. Remove tags from `app/data/tags.json` that no longer have any posts.

Retired on 2026-10-15: the 20 archived posts, `number-systems/*`, `multifunctional-ai-assistant/*`, `ai-powered-app-for-speaking-test-prep`, `ai-powered-speaking-tutor`, `how-to-reorder-and-squash-with-git`, `github-actions-ec2-deployment-troubleshooting-guide`, `how-i-made-my-program-140-times-faster`, `vibe-coding-as-learning-experience`, and the never-rendered `app/series/` (Perfmate). Retired on 2026-11-06: the whole `cryptography` series (`symmetric-asymmetric-cryptography`, `common-asymmetric-algorithms-rsa`, `common-asymmetric-algorithms-ecc`). Retired on 2026-11-18 (content audit): the `radio-buttons` and `authentication` series, `understanding-r-squared`, the AuStride project (`austride-overview`), three LingoBun posts (`lingobun-learning-language-seriously`, `lingobun-logo-a-case-study-on-logo-design-in-the-era-of-ai`, `designing-for-visibility-adaptive-input-fields-in-lingobun`), `revamping-my-personal-website-with-claude-design-claude-code` and `prototyping-made-easy-how-emerging-tooling-has-transformed-the-ui-design-workflow`. Retired on 2026-11-21 (Strobe refactor): `strobe-assistant-part-4-how-cognito-and-auth-fit-in` (redirects to the security post that absorbed it), the Part 5–7 placeholders and `networking-and-vpc`; Parts 1–3 and `sign-in-once-verify-anywhere-how-cognito-tokens-work` left the Strobe project as standalone background notes.

## Tags

`app/data/tags.json` holds the canonical tags (16 since 2026-11-18, when `web` lost its last post) and their colours; the `/posts` filter shows exactly these. Use only these in posts: ai, llm, agents, evals, machine-learning, deep-learning, design, uiux, casestudy, process, productivity, dev, security, auth, aws, qut. Tags aren't vault properties and `/update-pipeline` keeps a post's tags, so change them in the MDX. A new tag needs an entry in `tags.json`.

## Publishing with Claude Code

Drafts live outside this repo, in the Obsidian vault (`~/projects/Notes`), which is the single source of truth for every post, project write-up and translation. Run the `run-board` skill to work the whole board (finalise, publish, update), `/publish-pipeline` to work the publish queue, or `/publish-pipeline <note path>` for specific notes. It stages Ready notes on main (whatever their date; see "Scheduled posts" below), restages Ready notes edited since, writes their translations into the vault next to the originals (held for review when the self-check flags anything), publishes reviewed translations, and updates the notes' frontmatter. The pipeline is driven by the notes' frontmatter; see `.agents/skills/publish-pipeline/SKILL.md` for the properties and the review flow.

### Scheduled posts

A post's `publishedAt` is its go-live day. A post dated after the build's day (Australia/Brisbane, `scripts/site-date.mjs`) is **staged**: its MDX is on main, but the content index (`scripts/generate-content-index.mjs`) serves it as a "coming soon" placeholder with a one-line body ("This post will be published on …"), so it behaves like any placeholder above (off Home, `/posts`, search, the sitemap and RSS; its URL is `noindex`) and its content isn't on the site. `npm run dev` shows it in full, for previewing.

It goes live with the first production build on or after its date. `.github/workflows/scheduled-publish.yml` makes sure there is one: at 00:17, 01:17 and 06:17 Brisbane time it runs `scripts/due-posts.mjs --live https://jessewei.net`, which compares post dates with the live deployment's `/build-info.json` (the day it was built), and if a staged post is due it calls the Vercel deploy hook in the repository secret `VERCEL_DEPLOY_HOOK_URL`. `scripts/vercel-ignore-build.sh` lets that build through (it would otherwise skip a commit that's already deployed). Nothing is committed and no Claude or vault is involved, so going live works while the Mac is off; the dates are the schedule, so there's no cron to change per post. To publish early, run the workflow by hand (Actions → Scheduled publish → Run workflow) after restaging the note with an earlier date.

The repository is public: a staged post's MDX and images are readable on GitHub before its date, just not on the site.

To change a published post, edit its note and set its status to `Updated`, then run `/update-pipeline`. It writes each note's current content into its post as is (keeping the post's URL and frontmatter), sets `updatedAt` (shown as "Updated" next to the publish date: the deploy day, unless you set the note's `updatedAt` to another date), updates link text in other posts that quotes a changed title, deploys every queued update in one build and sets the notes back to Published. Each language's note is updated on its own. See `.agents/skills/update-pipeline/SKILL.md`.

`public/search-index.json` and `app/data/content-index.json` are generated (by `prebuild` and `predev`) and gitignored, so the pipeline step that restores `public/search-index.json` before committing has nothing to do.
